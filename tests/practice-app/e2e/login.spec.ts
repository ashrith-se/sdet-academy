import { test, expect } from '@playwright/test';

test.beforeEach(async ({ request }) => {
  await request.post('/__reset');
});

test('valid login shows welcome status (getByLabel/getByRole)', async ({ page }) => {
  await page.goto('/login.html');
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('status')).toHaveText('Welcome, user@example.test');
});

test('wrong password shows alert', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('nope');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('alert')).toHaveText('Invalid email or password');
  await expect(page.getByRole('status')).toHaveCount(0);
});

test('fragile css selector also finds the login button', async ({ page }) => {
  await page.goto('/login.html');
  await expect(page.locator('div.form > div:nth-child(3) > button.btn.btn-primary')).toHaveText('Login');
});

test('mutant login-no-success-message: the welcome check fails', async ({ page, baseURL }) => {
  await page.context().addCookies([{ name: 'mutant', value: 'login-no-success-message', url: baseURL! }]);
  await page.goto('/login.html');
  await page.getByLabel('Email').fill('user@example.test');
  await page.getByLabel('Password').fill('Password123!');
  await page.getByRole('button', { name: 'Login' }).click();
  // the very assertion a correct test makes must fail against the mutant
  let detected = false;
  try {
    await expect(page.getByRole('status')).toHaveText('Welcome, user@example.test', { timeout: 1500 });
  } catch {
    detected = true;
  }
  expect(detected).toBe(true);
  await expect(page.getByRole('status')).toHaveCount(0);
});

test('shop search filters products and add to cart works after sign in', async ({ page }) => {
  await page.goto('/shop.html');
  await page.getByRole('button', { name: 'Sign in as demo user' }).click();
  await expect(page.locator('#auth-state')).toHaveText('Signed in');
  await page.getByLabel('Search products').fill('mug');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByTestId('result-count')).toHaveText('1 products found');
  await page.getByRole('button', { name: 'Add Assertion Mug to cart' }).first().click();
  await expect(page.getByTestId('cart-count')).toHaveText('1');
});
