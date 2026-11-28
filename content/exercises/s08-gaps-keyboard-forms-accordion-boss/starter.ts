import { test, expect } from '@playwright/test';

test('the second accordion question opens and closes', async ({ page }) => {
  await page.goto('/lab-menus.html');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');

  const question = page.getByRole('button', { name: 'What is an assertion?' });
  const answer = page.getByRole('region', { name: 'What is an assertion?' });

  // At the start the question is closed.
  await expect(question).toHaveAttribute('aria-expanded', 'false');
  await expect(answer).toBeHidden();

  // Open it.
  await question.click();
  // 👉 YOUR TURN 1: expect aria-expanded to be 'true'.
  // 👉 YOUR TURN 2: expect the answer text to be 'An assertion checks that something is true.'
  await expect(question).toHaveAttribute('aria-expanded', 'TODO');
  await expect(answer).toHaveText('TODO');

  // Open the first question too. The second one must stay open.
  await page.getByRole('button', { name: 'What is a locator?' }).click();
  await expect(answer).toBeVisible();

  // Close the second question with the keyboard: focus it and press Enter.
  await question.focus();
  await page.keyboard.press('Enter');
  // 👉 YOUR TURN 3: expect aria-expanded to be 'false' and the answer to be hidden.

});
