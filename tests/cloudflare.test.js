import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { d1Community } from '../cloudflare/community.js';
import worker from '../cloudflare/worker.js';
import { challenges } from '../server/flags.js';

test('D1 adapter uses conditional writes to preserve concurrent founders and consent', async () => {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../cloudflare/migrations/0001_community.sql', import.meta.url), 'utf8'));
  let conflicts = 0;
  const db = { prepare(sql) {
    let args = [];
    return { bind(...values) { args = values; return this; },
      async first() { return sqlite.prepare(sql).get(...args); },
      async run() {
        const result = sqlite.prepare(sql).run(...args);
        if (result.changes === 0) conflicts++;
        return { meta: { changes: result.changes } };
      }
    };
  } };
  const handler = d1Community(db);
  function client() {
    let cookie = '';
    return async (action, body) => {
      const response = await handler(new Request('https://hacklab.example/api/community' + (action ? '/' + action : ''), {
        method: body === undefined ? 'GET' : 'POST', headers: { cookie, 'content-type': 'application/json' },
        ...(body === undefined ? {} : { body: JSON.stringify(body) })
      }));
      if (response.headers.has('set-cookie')) cookie = response.headers.get('set-cookie').split(';')[0];
      assert.equal(response.status, 200);
      return response.json();
    };
  }
  try {
    const a = client(), b = client();
    for (const id of Object.keys(challenges)) {
      await a('start', { challengeId: id }); await b('start', { challengeId: id });
      const results = await Promise.all([a('complete', { challengeId: id, flag: challenges[id].flag }), b('complete', { challengeId: id, flag: challenges[id].flag })]);
      assert.ok(results.every(result => result.correct));
    }
    assert.ok(conflicts > 0);
    assert.deepEqual((await a()).founders.map(p => p.founding), [1, 2]);
    const joined = await a('launch', { email: 'qa@example.com', consent: true });
    assert.equal(joined.me.earlyAccess, true);
    assert.ok(!JSON.stringify(joined).includes('qa@example.com'));
  } finally { sqlite.close(); }
});

test('Worker routes root/profile/referrals, keeps security headers, and simulates SQL', async () => {
  const env = { ASSETS: { async fetch(req) { return new Response(new URL(req.url).pathname); } } };
  for (const [path, expected] of [['/', '/index.html'], ['/profile', '/lab.html']]) {
    const response = await worker.fetch(new Request('https://hacklab.example' + path), env);
    assert.equal(await response.text(), expected);
    assert.equal(response.headers.get('X-Frame-Options'), 'DENY');
  }
  const referral = await worker.fetch(new Request('https://hacklab.example/r/mick'), env);
  assert.equal(referral.status, 302);
  assert.equal(referral.headers.get('location'), '/community.html?ref=mick');
  const sql = await worker.fetch(new Request('https://hacklab.example/api/search?q=' + encodeURIComponent("' OR 1=1 -- ")), env);
  assert.equal((await sql.json()).flag, challenges['sqli-1'].flag);
});
