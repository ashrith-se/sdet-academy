import { test, expect } from '@playwright/test';

// FINAL ASSESSMENT for Project 3. You write the whole journey. The steps are in the instructions.
// The shop is reset before each test. The demo customer is user@example.test with Password123!
const address = { fullName: 'Test Buyer', street: '1 Test Street', city: 'Testville', postcode: 'TE1 1ST', country: 'GB' };

test.beforeEach(async ({ request }) => {
  await request.post('/__reset');
});

test('a customer finds a product, buys it and sees it in the history', async ({ page }) => {
  // 👉 YOUR TURN: write the journey from the instructions (sign in, filter, product page, checkout, confirmation, history).
});

test('checkout refuses an empty address', async ({ page }) => {
  // 👉 YOUR TURN: sign in, put a product in the cart, press Place order with an empty form, and check the error.
});
