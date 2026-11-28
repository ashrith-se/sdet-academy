// Boss challenge: ShopPage must have ONE job. Price work belongs to the price helper.
export interface Item {
  name: string;
  cents: number;
  qty: number;
}

export interface Prices {
  format(cents: number): string;
  total(items: Item[]): number;
}

export interface PageLike {
  fill(selector: string, text: string): Promise<void>;
  click(selector: string): Promise<void>;
}

export class PriceTools implements Prices {
  format(cents: number): string {
    return `$${(cents / 100).toFixed(2)}`;
  }
  total(items: Item[]): number {
    return items.reduce((sum, item) => sum + item.cents * item.qty, 0);
  }
}

export class ShopPage {
  private page: PageLike;
  private prices: Prices;

  constructor(page: PageLike, prices: Prices = new PriceTools()) {
    this.page = page;
    this.prices = prices;
  }

  async search(term: string): Promise<void> {
    await this.page.fill('#q', term);
    await this.page.click('#go');
  }

  // 👉 YOUR TURN: these two methods do the price math themselves.
  // Make them ask this.prices instead.
  totalText(items: Item[]): string {
    const cents = items.reduce((sum, item) => sum + item.cents * item.qty, 0);
    return `$${(cents / 100).toFixed(2)}`;
  }

  lineText(item: Item): string {
    return `${item.name}: $${((item.cents * item.qty) / 100).toFixed(2)}`;
  }
}
