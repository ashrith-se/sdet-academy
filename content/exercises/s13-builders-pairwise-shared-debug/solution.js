// Debug mission: two builders must never share data.
export class OrderBuilder {
  items = [];
  withItem(name) {
    this.items.push(name);
    return this;
  }
  build() {
    return { items: [...this.items] };
  }
}
