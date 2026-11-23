import type { Page } from '@playwright/test';
export async function signUp(page: Page) {
  await page.goto('/signup.html');
  await page.getByLabel('Full name').fill('Ada Tester');
  await page.getByLabel('Email address').fill('ada@example.test');
  await page.getByLabel('About you').fill('I test things for fun.');

  // 👉 YOUR TURN: three more controls.
  // 1) Choose India in the Country list.
  // 2) Choose the Pro plan (radio button).
  // 3) Tick "I accept the terms". Leave the newsletter box alone.

  await page.getByRole('button', { name: 'Create account' }).click();
}
