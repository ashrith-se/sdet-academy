import { test, expect } from '@playwright/test';
// Round task 1: the sign-up page of the Accessibility lab. All data is made up.
// The page is at /lab/a11y-form.html. Think like a user: find each control by its label or role.
test.beforeEach(async ({ page }) => {
    await page.goto('/lab/a11y-form.html');
});
test('a visitor creates an account and sees a confirmation', async ({ page }) => {
    await page.getByLabel('Full name').fill('Sam Test');
    await page.getByLabel('Email address').fill('sam@example.test');
    await page.getByLabel('Password').fill('longenough1');
    await page.getByLabel('I accept the terms').check();
    await page.getByRole('button', { name: 'Create account' }).click();
    // 👉 YOUR TURN 1: the status message shows the email of the new account.
    // The text is: Account created for  (then the email). Replace 'TODO'.
    await expect(page.getByRole('status')).toHaveText('TODO');
});
test('the logo has a text for people who cannot see it', async ({ page }) => {
    // 👉 YOUR TURN 2: find the image by its role (img) and its name (Academy logo), and expect it to be visible.
    await expect(page.getByRole('img', { name: 'TODO' })).toBeVisible();
});
test('a missing field shows a helpful message', async ({ page }) => {
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page.getByRole('status')).toHaveText('Please fill in every field and accept the terms.');
});
