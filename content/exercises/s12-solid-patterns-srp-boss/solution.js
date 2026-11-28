// Boss challenge: ShopPage must have ONE job. Price work belongs to the price helper.
export class PriceTools {
  format(cents) {
    return `$${(cents / 100).toFixed(2)}`;
  }
  total(items) {
    return items.reduce((sum, item) => sum + item.cents * item.qty, 0);
  }
}
export class ShopPage {
  page;
  prices;
  constructor(page, prices = new PriceTools()) {
    this.page = page;
    this.prices = prices;
  }
  async search(term) {
    await this.page.fill('#q', term);
    await this.page.click('#go');
  }
  totalText(items) {
    return this.prices.format(this.prices.total(items));
  }
  lineText(item) {
    return `${item.name}: ${this.prices.format(item.cents * item.qty)}`;
  }
}
