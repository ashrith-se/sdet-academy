import { test, expect } from '@playwright/test';

test('the contact card greets the name that was typed', async ({ page }) => {
  await page.goto('/lab-shadow-svg-canvas.html');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');

  // The card is a custom element with an open shadow root. Search inside it.
  const card = page.getByTestId('contact-card');
  // 👉 YOUR TURN: this types nothing. Type the name Sam.
  await card.getByLabel('Your name').fill('');
  await card.getByRole('button', { name: 'Greet' }).click();
  await expect(card.getByRole('alert')).toHaveText('Hello, Sam!');

  // An empty name gets a different message.
  await card.getByLabel('Your name').fill('');
  await card.getByRole('button', { name: 'Greet' }).click();
  await expect(card.getByRole('alert')).toHaveText('Please type your name first.');
});
