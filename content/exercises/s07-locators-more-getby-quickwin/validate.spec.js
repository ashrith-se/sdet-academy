import { test, expect } from '@playwright/test';
import { searchBox, logo, closeButton } from './find-fields.js';

const html = "<input placeholder=\"Search products\">\n<img alt=\"Shop logo\" src=\"data:image/gif;base64,R0lGODlhAQABAAAAACw=\" width=\"20\" height=\"20\">\n<button title=\"Close dialog\" onclick=\"document.getElementById('s').textContent='closed'\">x</button>\n<p id=\"s\">open</p>";

test('searchBox finds the box by its placeholder text', async ({ page }) => {
  await page.setContent(html);
  const n = await searchBox(page).count();
  expect(n, 'searchBox found ' + n + ' element(s). Use the placeholder text exactly as the page shows it: Search products.').toBe(1);
  await searchBox(page).fill('mug');
  await expect(page.getByPlaceholder('Search products'), 'The box should hold the text you typed.').toHaveValue('mug');
});

test('logo finds the image by its alt text', async ({ page }) => {
  await page.setContent(html);
  const n = await logo(page).count();
  expect(n, 'logo found ' + n + ' element(s). Use the alt text of the image: Shop logo.').toBe(1);
  expect(await logo(page).evaluate((el) => el.tagName), 'logo should find the <img> element.').toBe('IMG');
});

test('closeButton finds the button by its title', async ({ page }) => {
  await page.setContent(html);
  const n = await closeButton(page).count();
  expect(n, 'closeButton found ' + n + ' element(s). Use the title text of the button: Close dialog.').toBe(1);
  await closeButton(page).click({ timeout: 3000 });
  await expect(page.locator('#s'), 'After the click the page should say closed.').toHaveText('closed');
});
