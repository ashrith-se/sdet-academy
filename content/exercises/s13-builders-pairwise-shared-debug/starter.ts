// Debug mission: two builders must never share data.
export interface Order {
  items: string[];
}

const sharedItems: string[] = [];

export class OrderBuilder {
  // 👉 YOUR TURN: find what is shared between builders, and fix it.
  private items: string[] = sharedItems;

  withItem(name: string): this {
    this.items.push(name);
    return this;
  }

  build(): Order {
    return { items: this.items };
  }
}
