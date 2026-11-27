import { test, expect } from '@playwright/test';

test('picking Banana shows the right label and the right value', async ({ page }) => {
  await page.goto('/lab-dropdowns.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  // The Size list starts on Medium.
  await expect(page.getByLabel('Size')).toHaveValue('m');

  // Two Springfield options look the same. Pick the second one by its value.
  await page.getByLabel('Home town').selectOption('springfield-mo');
  await expect(page.getByTestId('hometown-result')).toHaveText('Home town value: springfield-mo');

  // Pick Banana by its value.
  const fruit = page.getByLabel('Favourite fruit');
  await fruit.selectOption('banana');
  await expect(fruit).toHaveValue('banana');

  // 👉 YOUR TURN: write the whole text the page shows after the pick.
  const expectedText = 'You picked: Banana (value: banana)';
  await expect(page.getByTestId('fruit-result')).toHaveText(expectedText);
});
