import { test } from 'node:test';
import assert from 'node:assert/strict';
import { waitForServer } from './ready.js';

test('works against the real practice app', async () => {
  assert.equal(await waitForServer(process.env.PRACTICE_URL), true, 'The practice app answers /health with 200, so the first attempt succeeds.');
});
test('keeps trying while the server is not listening', async () => {
  let calls = 0;
  const fetchFn = async () => {
    calls++;
    if (calls < 3) throw new TypeError('fetch failed');
    return { ok: true };
  };
  assert.equal(await waitForServer('http://127.0.0.1:1', { attempts: 5, waitMs: 1, fetchFn }), true, 'Two failures, then success: resolve true.');
  assert.equal(calls, 3, 'It should stop calling as soon as one attempt succeeds.');
});
test('a 503 answer counts as not ready', async () => {
  let calls = 0;
  const fetchFn = async () => ({ ok: ++calls > 1 });
  assert.equal(await waitForServer('http://127.0.0.1:1', { attempts: 3, waitMs: 1, fetchFn }), true, 'res.ok false means "not ready yet", try again.');
  assert.equal(calls, 2, 'One not-ok answer, then success.');
});
test('gives up with a clear message after the last attempt', async () => {
  let calls = 0;
  const fetchFn = async () => {
    calls++;
    throw new Error('ECONNREFUSED');
  };
  await assert.rejects(() => waitForServer('http://127.0.0.1:1', { attempts: 3, waitMs: 1, fetchFn }), /Server not ready after 3 attempts/, 'After 3 failures, throw an Error mentioning the number of attempts.');
  assert.equal(calls, 3, 'Exactly three tries.');
});
test('asks for the health endpoint of the given base URL', async () => {
  const seen = [];
  await waitForServer('http://127.0.0.1:4999', { attempts: 1, waitMs: 1, fetchFn: async (u) => { seen.push(String(u)); return { ok: true }; } });
  assert.deepEqual(seen, ['http://127.0.0.1:4999/health'], 'The request goes to <baseUrl>/health.');
});
