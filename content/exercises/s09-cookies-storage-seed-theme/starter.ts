import { test, expect } from '@playwright/test';

test('a saved dark theme is used when the page opens', async ({ page }) => {
  await page.goto('/account.html');

  // Seed the state: write one value into localStorage, like the page would after a user choice.
  // 👉 YOUR TURN: the page reads the key "theme". Seed the value 'dark' instead of 'light'.
  await page.evaluate(() => localStorage.setItem('theme', 'light'));

  // Reload so the page script reads the saved value.
  await page.reload();

  // Assert the behaviour: the select shows the saved theme and the page uses it.
  await expect(page.getByTestId('theme')).toHaveValue('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
