// Debug mission: a page object with a component inside it.
import type { Page } from '@playwright/test';

export class CartBadge {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async count() {
    return Number(await this.page.getByTestId('cart-count').textContent());
  }
}

export class ShopPage {
  private page: Page;
  private badge: CartBadge;

  constructor(page: Page) {
    this.page = page;
    this.badge = new CartBadge(page);
  }

  async addProduct() {
    await this.page.getByRole('button', { name: 'Add to cart' }).click();
  }

  async cartCount() {
    return await this.badge.count();
  }
}
