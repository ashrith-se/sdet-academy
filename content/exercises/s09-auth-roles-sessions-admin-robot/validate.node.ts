import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adminListIsGuarded } from './admin-check.ts';

const base = process.env.PRACTICE_URL ?? '';

type Faults = { adminRefused?: boolean; userAllowed?: boolean; nobodyAllowed?: boolean; down?: boolean };

// A fake app. The options switch on a different fault each time.
function fakeFetch(f: Faults): typeof fetch {
  const json = (status: number, body: object): Response =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  return (async (input: string | URL | Request, init: RequestInit = {}): Promise<Response> => {
    if (f.down) throw new TypeError('fetch failed');
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
    if (url.pathname === '/api/login') {
      const body = JSON.parse(String(init.body)) as { email: string };
      return json(200, { token: body.email.startsWith('admin') ? 'admin-token' : 'user-token' });
    }
    if (url.pathname === '/api/admin/users') {
      const auth = new Headers(init.headers).get('authorization');
      if (!auth) return f.nobodyAllowed ? json(200, { users: [] }) : json(401, { error: 'Unauthorized' });
      if (auth === 'Bearer admin-token') return f.adminRefused ? json(403, { error: 'Admins only' }) : json(200, { users: [] });
      return f.userAllowed ? json(200, { users: [] }) : json(403, { error: 'Admins only' });
    }
    return json(404, { error: 'Not found' });
  }) as typeof fetch;
}
async function using<T>(impl: typeof fetch, fn: () => Promise<T>): Promise<T> {
  const saved = globalThis.fetch;
  globalThis.fetch = impl;
  try { return await fn(); } finally { globalThis.fetch = saved; }
}
const FAKE = 'http://fake.test';

test('on the healthy app the admin list check passes', async () => {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const r = await adminListIsGuarded(base);
  assert.equal(typeof r.details, 'string', 'Return { passed, details } with a short sentence in details.');
  assert.equal(r.passed, true, 'The app is healthy, so the check should pass. If it says "should get status 0", you still need to replace the zeros. Details: ' + r.details);
});
test('it passes on a different healthy app', async () => {
  const r = await using(fakeFetch({}), () => adminListIsGuarded(FAKE));
  assert.equal(r.passed, true, 'A correct app must pass. Which status means "known but not allowed"? Details: ' + r.details);
});
test('it FAILS when a normal user can read the admin list', async () => {
  const r = await using(fakeFetch({ userAllowed: true }), () => adminListIsGuarded(FAKE));
  assert.equal(r.passed, false, 'A normal user got the admin list. The robot must say passed: false.');
});
test('it FAILS when a visitor without login can read the admin list', async () => {
  const r = await using(fakeFetch({ nobodyAllowed: true }), () => adminListIsGuarded(FAKE));
  assert.equal(r.passed, false, 'A visitor with no login got the admin list. The robot must say passed: false.');
});
test('it FAILS when the admin is refused', async () => {
  const r = await using(fakeFetch({ adminRefused: true }), () => adminListIsGuarded(FAKE));
  assert.equal(r.passed, false, 'The admin must be let in. Keep the admin check from the starter.');
});
test('it does not crash when the server cannot be reached', async () => {
  const r = await using(fakeFetch({ down: true }), () => adminListIsGuarded(FAKE));
  assert.equal(r.passed, false, 'If the server is down the robot should say passed: false.');
});
