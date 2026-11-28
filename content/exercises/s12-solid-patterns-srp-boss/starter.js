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
  // 👉 YOUR TURN: these two methods do the price math themselves.
  // Make them ask this.prices instead.
  totalText(items) {
    const cents = items.reduce((sum, item) => sum + item.cents * item.qty, 0);
    return `$${(cents / 100).toFixed(2)}`;
  }
  lineText(item) {
    return `${item.name}: $${((item.cents * item.qty) / 100).toFixed(2)}`;
  }
}
