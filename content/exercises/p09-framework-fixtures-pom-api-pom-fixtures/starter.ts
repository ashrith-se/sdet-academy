import { test as base, expect, type Locator, type Page } from '@playwright/test';

// Project 9, part 2: a page object, a component and a fixture, all in ONE file.
// A real framework keeps them in pages/, components/ and fixtures/. The academy runs one file at a time.

// A component: one product card. It is used inside a page, so a page object can hold many of them.
class ProductCard {
  root: Locator;
  constructor(root: Locator) {
    this.root = root;
  }
  name(): Locator {
    return this.root.getByRole('heading');
  }
  price(): Locator {
    return this.root.locator('[data-testid^="card-price-"]');
  }
  async addToCart(): Promise<void> {
    await this.root.getByRole('button').click();
  }
}

// A page object: where things are on the Find products page, and the actions a customer takes.
class ProductsPage {
  page: Page;
  constructor(page: Page) {
    this.page = page;
  }
  async open(): Promise<void> {
    await this.page.goto('/shop/products.html');
  }
  card(id: number): ProductCard {
    return new ProductCard(this.page.getByTestId('product-card-' + id));
  }
  count(): Locator {
    return this.page.getByTestId('result-count');
  }
  message(): Locator {
    return this.page.getByTestId('list-message');
  }
  async filterPrice(min: string, max: string): Promise<void> {
    await this.page.getByLabel('Minimum price').fill(min);
    await this.page.getByLabel('Maximum price').fill(max);
    await this.page.getByRole('button', { name: 'Apply filters' }).click();
  }
  async sortBy(value: string): Promise<void> {
    await this.page.getByLabel('Sort').selectOption(value);
    await this.page.getByRole('button', { name: 'Apply filters' }).click();
  }
}

// A fixture signs in through the API and hands a ready page object to each test.
type Fixtures = { productsPage: ProductsPage };
const test = base.extend<Fixtures>({
  productsPage: async ({ page }, use) => {
    await page.request.post('/__reset');
    await page.request.post('/api/login', { data: { email: 'user@example.test', password: 'Password123!' } });
    const products = new ProductsPage(page);
    // 👉 YOUR TURN: open the page, then give the page object to the test.
  },
});

test('the price filter keeps ten products', async ({ productsPage }) => {
  await productsPage.filterPrice('10', '20');
  await expect(productsPage.count()).toHaveText('10 products found');
});

test('a card is a component with a name, a price and an Add button', async ({ productsPage }) => {
  // Assertion Mug (id 5) is the second product in the default A to Z list, so it is on page 1.
  const mug = productsPage.card(5);
  await expect(mug.name()).toHaveText('Assertion Mug');
  await expect(mug.price()).toHaveText('$9.99');
  await mug.addToCart();
  await expect(productsPage.message()).toHaveText('Assertion Mug was added to your cart.');
});

test('sorting by price low to high shows the cheapest product first', async ({ productsPage }) => {
  await productsPage.sortBy('price:asc');
  // Selector Seeds (id 4) costs 4.75. Only a correct sort puts it on page 1.
  await expect(productsPage.card(4).price()).toHaveText('$4.75');
});
