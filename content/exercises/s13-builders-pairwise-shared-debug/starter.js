// Debug mission: two builders must never share data.
const sharedItems = [];
export class OrderBuilder {
  // 👉 YOUR TURN: find what is shared between builders, and fix it.
  items = sharedItems;
  withItem(name) {
    this.items.push(name);
    return this;
  }
  build() {
    return { items: this.items };
  }
}
