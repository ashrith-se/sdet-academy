// Debug mission: two builders must never share data.
export interface Order {
  items: string[];
}

export class OrderBuilder {
  private items: string[] = [];

  withItem(name: string): this {
    this.items.push(name);
    return this;
  }

  build(): Order {
    return { items: [...this.items] };
  }
}
