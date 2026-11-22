import { test } from 'node:test';
import assert from 'node:assert/strict';
import { probeApp } from './probe.js';

const base = process.env.PRACTICE_URL;
test('health endpoint answers 200 with JSON', async () => {
  const r = await probeApp(base);
  assert.equal(r.health.status, 200, 'GET /health should be 200 OK.');
  assert.deepEqual(r.health.body, { ok: true, app: 'practice-app' }, 'The body is JSON: parse it with res.json().');
});
test('the login page is HTML with a form', async () => {
  const r = await probeApp(base);
  assert.equal(r.login.status, 200, 'GET /login.html should be 200.');
  assert.equal(r.login.mediaType, 'text/html', 'Strip the "; charset=..." part from the Content-Type header.');
  assert.equal(r.login.hasForm, true, 'The login page HTML contains a <form element.');
});
test('a missing page is a 404, not an exception', async () => {
  const r = await probeApp(base);
  assert.equal(r.missing.status, 404, 'fetch does not throw for 404; read res.status.');
});
