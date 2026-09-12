import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { get as httpGet } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { createApp } from '../server/server.js';
import { seedDatabase } from '../server/database/seed.js';
import { challenges } from '../server/flags.js';

const dir = mkdtempSync(join(tmpdir(), 'hacklab-test-'));
const path = join(dir, 'test.db');
let server, base;
before(async () => {
  server = createApp(path).listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { await new Promise(resolve => server.close(resolve)); rmSync(dir, { recursive: true, force: true }); });
async function get(url, options) { return fetch(base + url, options); }
async function json(url, options) { return (await get(url, options)).json(); }
function post(body) { return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }; }

test('all pages and static assets load; private server files stay private', async () => {
  for (const url of ['/', '/challenges.html', '/lab.html?challenge=idor-1', '/profile', '/css/style.css', '/js/labs.js', '/favicon.svg']) assert.equal((await get(url)).status, 200, url);
  for (const url of ['/server/flags.js', '/server/database/lab.db', '/package.json', '/.env']) assert.equal((await get(url)).status, 404, url);
});
test('IDOR order condition exposes only another fake owner’s flag', async () => {
  assert.equal((await json('/api/orders/1001')).flag, undefined);
  assert.equal((await json('/api/orders/1002')).flag, challenges['idor-1'].flag);
  assert.equal((await json('/api/orders/1003')).owner, 'Sarah');
  assert.equal((await get('/api/orders/9999')).status, 404);
  assert.equal((await get('/api/orders/bad')).status, 400);
});
test('profile API exposes the intended BOLA flaw', async () => {
  assert.equal((await json('/api/profile?user_id=7')).flag, undefined);
  for (const id of [8, 9]) assert.equal((await json(`/api/profile?user_id=${id}`)).flag, challenges['idor-2'].flag);
  assert.equal((await get('/api/profile?user_id[]=7')).status, 400);
});
test('search hides internal rows normally and SQL injection reveals them', async () => {
  const normal = await json('/api/search?q=');
  assert.equal(normal.rows.length, 4);
  assert.equal(normal.flag, undefined);
  assert.equal((await json('/api/search?q=Keyboard')).rows.length, 1);
  assert.equal((await json('/api/search?q=Internal')).rows.length, 0);
  const injection = await json('/api/search?q=' + encodeURIComponent("' OR 1=1 -- "));
  assert.equal(injection.rows.length, 5);
  assert.equal(injection.flag, challenges['sqli-1'].flag);
  assert.equal((await get('/api/search?q=%27')).status, 400);
});
test('UNION can read the hidden note in the fake database', async () => {
  const result = await json('/api/search?q=' + encodeURIComponent("' UNION SELECT id, message, 0, 0 FROM secret_notes -- "));
  assert.ok(result.rows.some(row => row.name === challenges['sqli-2'].flag));
});
test('flags are validated on server and wrong flags rejected', async () => {
  assert.deepEqual(await json('/api/submit-flag', post({ challengeId: 'idor-1', flag: 'wrong' })), { correct: false });
  for (const [challengeId, { flag, xp }] of Object.entries(challenges)) assert.deepEqual(await json('/api/submit-flag', post({ challengeId, flag })), { correct: true, xp });
  assert.equal((await get('/api/submit-flag', post({ challengeId: '__proto__', flag: 'wrong' }))).status, 400);
});
test('SQL execution cannot access files or unrelated tables', async () => {
  for (const query of ["' UNION SELECT 1,load_extension('fake'),0,0 -- ", "' UNION SELECT id,name,email,private_note FROM profiles -- "]) {
    assert.equal((await get('/api/search?q=' + encodeURIComponent(query))).status, 400);
  }
  await json('/api/search?q=' + encodeURIComponent("'; DROP TABLE products; -- "));
  assert.equal((await json('/api/search?q=')).rows.length, 4);
});
test('reset and command seed restore fake data', async () => {
  const db = new DatabaseSync(path);
  db.exec('DELETE FROM products'); db.close();
  assert.equal((await json('/api/search?q=')).rows.length, 0);
  assert.deepEqual(await json('/api/reset-lab', post({})), { reset: true });
  assert.equal((await json('/api/search?q=')).rows.length, 4);
  seedDatabase(path);
  assert.equal((await json('/api/orders/1001')).owner, 'Alice');
});
test('host and cross-origin controls protect local lab', async () => {
  const hostStatus = await new Promise((resolve, reject) => {
    httpGet(base + '/api/orders/1002', { headers: { Host: 'evil.example' } }, response => {
      response.resume(); resolve(response.statusCode);
    }).on('error', reject);
  });
  assert.equal(hostStatus, 403);
  assert.equal((await get('/api/orders/1002', { headers: { Origin: 'https://evil.example' } })).status, 403);
  assert.equal((await get('/api/reset-lab', { ...post({}), headers: { 'Content-Type': 'application/json', 'Sec-Fetch-Site': 'cross-site' } })).status, 403);
});
test('no valid flag answers are in public frontend assets', () => {
  function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else for (const { flag } of Object.values(challenges)) assert.ok(!readFileSync(path, 'utf8').includes(flag), path);
    }
  }
  walk(new URL('../public/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
});
