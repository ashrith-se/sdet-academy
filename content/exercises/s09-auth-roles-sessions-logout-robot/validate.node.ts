import { test } from 'node:test';
import assert from 'node:assert/strict';
import { logoutEndsSession } from './logout-check.ts';

const base = process.env.PRACTICE_URL ?? '';

// A fake server whose logout does nothing (the old token keeps working). It is not a real planted bug.
function fakeFetch(opts: { logoutWorks?: boolean; down?: boolean }): typeof fetch {
  let alive = false;
  const json = (status: number, body: object): Response =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  return (async (input: string | URL | Request): Promise<Response> => {
    if (opts.down) throw new TypeError('fetch failed');
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
    if (url.pathname === '/api/login') { alive = true; return json(200, { token: 't1' }); }
    if (url.pathname === '/api/logout') { if (opts.logoutWorks) alive = false; return json(200, { ok: true }); }
    if (url.pathname === '/api/me') return alive ? json(200, { email: 'user@example.test', role: 'user' }) : json(401, { error: 'Unauthorized' });
    return json(404, { error: 'Not found' });
  }) as typeof fetch;
}
async function using<T>(impl: typeof fetch, fn: () => Promise<T>): Promise<T> {
  const saved = globalThis.fetch;
  globalThis.fetch = impl;
  try { return await fn(); } finally { globalThis.fetch = saved; }
}

test('on the healthy app the logout check passes', async () => {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const r = await logoutEndsSession(base);
  assert.equal(typeof r.details, 'string', 'Return { passed, details } with a short sentence in details.');
  assert.equal(r.passed, true, 'The app is healthy, so the check should pass. Details: ' + r.details);
});
test('it FAILS when logout leaves the old token working', async () => {
  const r = await using(fakeFetch({ logoutWorks: false }), () => logoutEndsSession('http://fake.test'));
  assert.equal(r.passed, false, 'After logout the old token still gets status 200 here. A good robot must report passed: false. Did you use after.status in `passed`?');
});
test('it passes when logout really ends the session', async () => {
  const r = await using(fakeFetch({ logoutWorks: true }), () => logoutEndsSession('http://fake.test'));
  assert.equal(r.passed, true, 'Logout works in this fake app, so the robot should pass. Details: ' + r.details);
});
test('it does not crash when the server cannot be reached', async () => {
  const r = await using(fakeFetch({ down: true }), () => logoutEndsSession('http://fake.test'));
  assert.equal(r.passed, false, 'If the server is down the robot should say passed: false.');
});
