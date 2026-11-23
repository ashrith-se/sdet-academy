import { test, expect } from '@playwright/test';

// One row of data for each login we want to try.
const logins = [
  { name: 'a correct password', email: 'user@example.test', password: 'Password123!', works: true, message: 'Welcome, user@example.test' },
  { name: 'a wrong password', email: 'user@example.test', password: 'not-the-password', works: false, message: 'Invalid email or password' },
];

for (const login of logins) {
  // 👉 YOUR TURN: something is wrong with the title on the next line.
  test('login check', async ({ page }) => {
    await page.goto('/login.html');
    await page.getByLabel('Email').fill(login.email);
    await page.getByLabel('Password').fill(login.password);
    await page.getByRole('button', { name: 'Login' }).click();
    const box = login.works ? page.getByRole('status') : page.getByRole('alert');
    await expect(box).toHaveText(login.message);
  });
}
