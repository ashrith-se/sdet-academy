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

// 👉 YOUR TURN: something here is shared by every ShopPage. Is that a good idea?
let badge: CartBadge | undefined;

export class ShopPage {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async addProduct() {
    await this.page.getByRole('button', { name: 'Add to cart' }).click();
  }

  async cartCount() {
    if (!badge) badge = new CartBadge(this.page);
    return await badge.count();
  }
}
