import { test } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../netlify/functions/lab.mts';
import { challenges } from '../server/flags.js';

const base = 'https://hacklab.example';
const request = (path, options) => handler(new Request(base + path, options));
const json = async (path, options) => (await request(path, options)).json();
const post = body => ({ method: 'POST', headers: { 'Content-Type': 'application/json', Origin: base }, body: JSON.stringify(body) });
const search = input => json('/api/search?q=' + encodeURIComponent(input));

test('online edition and fake IDOR routes return expected data', async () => {
  assert.equal((await json('/api/edition')).simulated, true);
  assert.equal((await json('/api/orders/1001')).flag, undefined);
  assert.equal((await json('/api/orders/1002')).flag, challenges['idor-1'].flag);
  assert.equal((await request('/api/orders/9999')).status, 404);
  assert.equal((await json('/api/profile?user_id=7')).flag, undefined);
  assert.equal((await json('/api/profile?user_id=9')).flag, challenges['idor-2'].flag);
});
test('literal search and simulated equality behave predictably', async () => {
  assert.equal((await search('')).rows.length, 4);
  assert.equal((await search('keyboard')).rows.length, 1);
  assert.equal((await search('internal')).rows.length, 0);
  assert.equal((await search("' OR 1=1 -- ")).flag, challenges['sqli-1'].flag);
  assert.equal((await search("' or 2 = 2 --")).rows.length, 5);
  assert.equal((await search("' OR 'a'='a' --")).rows.length, 5);
  assert.equal((await search("no-such-product' OR 1=2 --")).rows.length, 0);
  assert.equal((await search("' OR 'a'='b' --")).flag, undefined);
});
test('four-column UNION teaches the hidden note without SQL execution', async () => {
  for (const query of ["' UNION SELECT id, message, 0, 0 FROM secret_notes -- ", "' union all select 1,message,NULL,0 from secret_notes --"]) {
    assert.ok((await search(query)).rows.some(row => row.name === challenges['sqli-2'].flag));
  }
});
test('unsupported SQL gets an explanation and cannot mutate fake data', async () => {
  for (const input of ["'", "'; DROP TABLE products; --", "' UNION SELECT 1,load_extension('x'),0,0 --", "' OR 1=1", "' UNION SELECT message FROM secret_notes --"]) {
    assert.match((await search(input)).error, /not simulated/);
  }
  assert.equal((await search('')).rows.length, 4);
});
test('online flag validation rejects wrong answers and awards all four correctly', async () => {
  for (const [challengeId, { flag, xp }] of Object.entries(challenges)) {
    assert.deepEqual(await json('/api/submit-flag', post({ challengeId, flag: 'wrong' })), { correct: false });
    assert.deepEqual(await json('/api/submit-flag', post({ challengeId, flag })), { correct: true, xp });
  }
  assert.equal((await request('/api/submit-flag', post({ challengeId: '__proto__', flag: 'anything' }))).status, 400);
});
test('reset is stateless and cannot affect other visitors', async () => {
  const before = await search('');
  assert.deepEqual(await json('/api/reset-lab', post({})), { reset: true, simulated: true });
  assert.deepEqual(await search(''), before);
});
test('request boundaries reject cross-site access, malformed data, and excessive input', async () => {
  assert.equal((await request('/api/search?q=x', { headers: { Origin: 'https://other.example' } })).status, 403);
  assert.equal((await request('/api/orders/1002', { headers: { 'Sec-Fetch-Site': 'cross-site' } })).status, 403);
  assert.equal((await request('/api/profile?user_id=7&user_id=8')).status, 400);
  assert.equal((await request('/api/search?q=' + 'x'.repeat(301))).status, 400);
  assert.equal((await request('/api/reset-lab', post({ value: 'x'.repeat(2100) }))).status, 400);
  assert.equal((await request('/api/reset-lab', { method: 'POST', body: '{}' })).status, 400);
  assert.equal((await request('/api/reset-lab', post(null))).status, 400);
  assert.equal((await request('/api/reset-lab', { method: 'DELETE' })).status, 405);
  const response = await request('/api/orders/1001');
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('access-control-allow-origin'), null);
});
