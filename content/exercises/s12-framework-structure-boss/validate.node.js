import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createContext } from './context.js';

const practice = process.env.PRACTICE_URL ?? '';

test('the base URL comes from BASE_URL, with a safe default', () => {
  assert.equal(createContext({ BASE_URL: 'http://example.test:9' }, () => {}).api.baseUrl, 'http://example.test:9', 'When BASE_URL is set, the API helper must use it.');
  assert.equal(createContext({}, () => {}).api.baseUrl, 'http://127.0.0.1:4320', 'When BASE_URL is missing, use http://127.0.0.1:4320.');
});

test('the logger writes lines with the shop-tests prefix', async () => {
  const lines = [];
  const ctx = createContext({ BASE_URL: practice }, (line) => lines.push(line));
  ctx.logger.info('hello');
  assert.deepEqual(lines, ['[shop-tests] hello'], 'The logger prefix should be shop-tests, so a line looks like [shop-tests] hello.');
});

test('a wrong password is refused', async () => {
  const ctx = createContext({ BASE_URL: practice }, () => {});
  await assert.rejects(ctx.api.login('user@example.test', 'wrong-password'), { message: 'login failed: 401' }, 'A wrong password should give login failed: 401.');
});

test('login and cart work, and the log never shows the password', async () => {
  await fetch(`${practice}/__reset`, { method: 'POST' });
  const lines = [];
  const ctx = createContext({ BASE_URL: practice }, (line) => lines.push(line));
  await ctx.api.login('user@example.test', 'Password123!');
  const cart = await ctx.api.addToCart(5, 2);
  assert.equal(cart.count, 2, 'Two units were added, so the cart count should be 2.');
  assert.equal(cart.total, 19.98, 'Two items at 9.99 each should total 19.98.');
  assert.ok(lines.some((l) => l.includes('user@example.test')), 'The log should show who logged in.');
  assert.ok(!lines.join('\n').includes('Password123!'), 'The password must never be written to the log.');
});
