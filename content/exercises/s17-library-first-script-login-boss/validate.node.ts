import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { loginMessage } from './loginscript.ts';

const BASE = process.env.PRACTICE_URL ?? '';
const mutant = process.env.MUTANT_ID;
const launched: any[] = [];
const realLaunch = chromium.launch.bind(chromium);
(chromium as any).launch = async (...args: any[]) => {
  const browser = await (realLaunch as any)(...args);
  launched.push(browser);
  if (mutant) {
    const newPage = browser.newPage.bind(browser);
    browser.newPage = (options: any = {}) => newPage({ ...options, extraHTTPHeaders: { ...options.extraHTTPHeaders, 'x-mutant': mutant } });
  }
  return browser;
};
after(async () => {
  for (const b of launched) await b.close().catch(() => {});
});

test('a correct login shows the welcome message', async () => {
  const text = await loginMessage(BASE, 'user@example.test', 'Password123!');
  assert.equal(text, 'Welcome, user@example.test', 'Expected "Welcome, user@example.test" but got "' + text + '". Did you fill both fields and click Login?');
});
test('a wrong password shows the error message', async () => {
  const text = await loginMessage(BASE, 'user@example.test', 'wrong-password');
  assert.equal(text, 'Invalid email or password', 'Expected the error text "Invalid email or password" but got "' + text + '".');
});
test('the browser is closed at the end', () => {
  assert.ok(launched.every((b) => !b.isConnected()), 'A browser is still open. The script must close it.');
});
