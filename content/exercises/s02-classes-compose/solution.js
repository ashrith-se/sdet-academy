export class Checkout {
  #calls = 0;

  constructor(pricing, logger) {
    this.pricing = pricing;
    this.logger = logger;
  }

  total(items) {
    const sum = items.reduce((s, item) => s + this.pricing.priceOf(item), 0);
    this.#calls++;
    this.logger.log(`total: ${sum}`);
    return sum;
  }

  get count() {
    return this.#calls;
  }
}
