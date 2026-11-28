import { test as base, expect, type APIRequestContext, type Page } from '@playwright/test';

// Project 3, milestone 6: fixtures and page objects, all in ONE file.
// A real project keeps these parts in separate files. The academy runs one file at a time, so they sit together here.

// Part 1: a small API helper. It knows the shop API. Tests never repeat URLs.
class ShopApi {
  request: APIRequestContext;
  constructor(request: APIRequestContext) {
    this.request = request;
  }
  async reset() {
    await this.request.post('/__reset');
  }
  async signIn() {
    await this.request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
  }
  async addToCart(productId: number, qty: number) {
    await this.request.post('/api/cart', { data: { productId, qty } });
  }
}

// Part 2: a page object. It knows where things are on the checkout page. The test decides what to check.
class CheckoutPage {
  page: Page;
  constructor(page: Page) {
    this.page = page;
  }
  async open() {
    await this.page.goto('/shop/checkout.html');
  }
  total() {
    return this.page.getByTestId('checkout-total');
  }
  async fillAddress(a: { fullName: string; street: string; city: string; postcode: string; country: string }) {
    await this.page.getByLabel('Full name').fill(a.fullName);
    await this.page.getByLabel('Street address').fill(a.street);
    await this.page.getByLabel('City').fill(a.city);
    await this.page.getByLabel('Postcode').fill(a.postcode);
    await this.page.getByLabel('Country').selectOption(a.country);
  }
  async placeOrder() {
    await this.page.getByRole('button', { name: 'Place order' }).click();
  }
  error(field: string) {
    return this.page.getByTestId('error-' + field);
  }
}

// Part 3: fixtures. A test lists the names it needs. The runner builds them in order.
type Fixtures = { shopApi: ShopApi; checkoutPage: CheckoutPage };
const test = base.extend<Fixtures>({
  shopApi: async ({ page }, use) => {
    const api = new ShopApi(page.request);
    await api.reset();
    await api.signIn();
    await use(api);
  },
  checkoutPage: async ({ page, shopApi }, use) => {
    // 👉 YOUR TURN: put 2 of product 1 in the cart with shopApi, then open the checkout page.
    // Then give the page object to the test with use().
    await use(new CheckoutPage(page));
  },
});

const address = { fullName: 'Test Buyer', street: '1 Test Street', city: 'Testville', postcode: 'TE1 1ST', country: 'GB' };

test('the checkout total is the subtotal plus shipping', async ({ checkoutPage }) => {
  await expect(checkoutPage.total()).toHaveText('$30.00');
});

test('an empty address is refused', async ({ checkoutPage, page }) => {
  await checkoutPage.placeOrder();
  await expect(checkoutPage.error('fullName')).toHaveText('Full name must be 2 to 60 characters long');
  await expect(page).toHaveURL(/checkout\.html/);
});

test('the confirmation shows the same total as the checkout', async ({ checkoutPage, page }) => {
  await expect(checkoutPage.total()).toHaveText('$30.00');
  await checkoutPage.fillAddress(address);
  await checkoutPage.placeOrder();
  await expect(page).toHaveURL(/confirmation\.html\?order=SHOP-/);
  await expect(page.getByTestId('order-total')).toHaveText('$30.00');
});
