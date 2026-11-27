import { test, expect } from '@playwright/test';
import answers from './answers.js';

test('your storage answers match what the real login page does', async ({ page, context }) => {
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('status')).toContainText('Welcome');

  const inspect = (p) => p.evaluate(() => ({
    local: Object.keys(localStorage),
    session: Object.keys(sessionStorage),
  }));
  const s = await inspect(page);
  const cookies = await context.cookies();
  const store = s.session.length ? 'sessionStorage' : s.local.length ? 'localStorage' : cookies.length ? 'cookie' : 'none';
  const key = (s.session[0] ?? s.local[0] ?? cookies[0]?.name) ?? null;

  expect(answers?.tokenStore, `The token is really kept in ${store}.`).toBe(store);
  expect(answers?.tokenKey, `The key is really "${key}".`).toBe(key);
  expect(answers?.cookiesSet, `The browser really holds ${cookies.length} cookie(s) after login. The server sends the token as JSON and also sets one HttpOnly session cookie.`).toBe(cookies.length);

  await page.reload();
  const afterReload = (await inspect(page)).session.length > 0;
  expect(answers?.survivesReload, `After a reload the token is really ${afterReload ? 'still there' : 'gone'}.`).toBe(afterReload);

  const other = await context.newPage();
  await other.goto('/login.html');
  const inNewTab = (await inspect(other)).session.length > 0;
  expect(answers?.newTabHasToken, `In a brand-new tab the token is really ${inNewTab ? 'visible' : 'NOT visible'}: sessionStorage is private to each tab.`).toBe(inNewTab);
});
