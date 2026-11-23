// Debug mission: a page object with a component inside it.
export class CartBadge {
  constructor(page) {
    this.page = page;
  }
  async count() {
    return Number(await this.page.getByTestId('cart-count').textContent());
  }
}
export class ShopPage {
  constructor(page) {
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
