import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ApiClient, ApiError } from './api-client.ts';

const base = process.env.PRACTICE_URL as string;

test('a good login keeps the token and later calls work', async () => {
  const api = new ApiClient(base);
  await api.login('user@example.test', 'Password123!');
  assert.ok(api.token, 'After a good login the client must keep the token.');
  const p = await api.product(1);
  assert.equal(p.name, 'Test Pyramid Poster');
});

test('a wrong password throws an ApiError with status 401', async () => {
  const api = new ApiClient(base);
  await assert.rejects(
    () => api.login('user@example.test', 'not-the-password'),
    (e: unknown) => e instanceof ApiError && e.status === 401,
    'A wrong password must make login() throw an ApiError with status 401. Right now the failure is hidden and the token is undefined.',
  );
  assert.equal(api.token, undefined, 'No token may be kept after a failed login.');
});

test('a missing product throws an ApiError with status 404', async () => {
  const api = new ApiClient(base);
  await assert.rejects(
    () => api.product(999),
    (e: unknown) => e instanceof ApiError && e.status === 404 && e.path === '/api/shop/products/999',
    'A product that does not exist must throw an ApiError with status 404 and the path in e.path.',
  );
});

test('the error message names the method, the path and the status', async () => {
  const api = new ApiClient(base);
  try {
    await api.product(999);
    assert.fail('Expected product(999) to throw.');
  } catch (e) {
    const msg = (e as Error).message;
    assert.match(msg, /GET \/api\/shop\/products\/999 failed with status 404/, 'The message must say what failed. You wrote: ' + msg);
    assert.match(msg, /Product not found/, 'The message must include the error text from the shop. You wrote: ' + msg);
  }
});
