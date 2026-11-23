import type { Page } from '@playwright/test';
export async function signUp(page: Page) {
  await page.goto('/signup.html');
  await page.getByLabel('Full name').fill('Ada Tester');
  await page.getByLabel('Email address').fill('ada@example.test');
  await page.getByLabel('About you').fill('I test things for fun.');

  await page.getByLabel('Country').selectOption('India');
  await page.getByRole('radio', { name: 'Pro' }).check();
  await page.getByLabel('I accept the terms').check();

  await page.getByRole('button', { name: 'Create account' }).click();
}
