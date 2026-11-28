import { test, expect, type Page } from '@playwright/test';

// Project 3, milestone 3: the product page and the cart.
// Every test starts from a clean shop, so tests do not depend on each other.
test.beforeEach(async ({ request }) => {
  await request.post('/__reset');
});

// Signs in without typing. page.request shares the browser cookies, so the page is signed in too.
async function signIn(page: Page) {
  await page.request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
}

test('the product page shows the name and the exact price', async ({ page }) => {
  await page.goto('/shop/product.html?id=1');
  await expect(page.getByTestId('product-name')).toHaveText('Test Pyramid Poster');
  // 👉 YOUR TURN: write the price as the page shows it. The poster costs twelve dollars and fifty cents.
  const expectedPrice = 'TODO';
  await expect(page.getByTestId('product-price')).toHaveText(expectedPrice);
});

test('a signed-in customer adds two posters to the cart', async ({ page }) => {
  await signIn(page);
  await page.goto('/shop/product.html?id=1');
  await page.getByLabel('Quantity').fill('2');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByTestId('cart-message')).toHaveText('Added 2 x Test Pyramid Poster to your cart.');
  await expect(page.getByTestId('cart-count')).toHaveText('2');
});

test('a signed-out visitor is asked to sign in', async ({ page }) => {
  await page.goto('/shop/product.html?id=1');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByTestId('cart-message')).toHaveText('Please sign in first.');
});

test('an unknown product shows a clear error', async ({ page }) => {
  await page.goto('/shop/product.html?id=999');
  await expect(page.getByTestId('product-error')).toHaveText('This product does not exist.');
});
