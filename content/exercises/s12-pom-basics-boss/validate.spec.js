import { test, expect } from '@playwright/test';
import { LoginPage } from './login-page.js';

test('a valid user sees the welcome message', async ({ page }) => {
  const login = new LoginPage(page);
  await login.open();
  await login.login('user@example.test', 'Password123!');
  await expect(login.welcome(), 'After a good login the status area should say Welcome, user@example.test').toHaveText('Welcome, user@example.test');
});

test('a wrong password shows the error and no welcome', async ({ page }) => {
  const login = new LoginPage(page);
  await login.open();
  await login.login('user@example.test', 'not-the-password');
  await expect(login.error(), 'A wrong password should show the alert text Invalid email or password').toHaveText('Invalid email or password');
  await expect(login.welcome(), 'A wrong password must not show a welcome message').toHaveCount(0);
});
