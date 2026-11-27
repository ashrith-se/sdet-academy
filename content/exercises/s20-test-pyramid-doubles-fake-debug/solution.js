// A FAKE cart for tests. It keeps its items in memory instead of in a real database.
// A good fake behaves like the real cart: it remembers items, and one cart does not see another.
export function makeFakeCart() {
  const items = [];
  return {
    add(sku, qty) {
      const found = items.find((i) => i.sku === sku);
      if (found) {
        found.qty += qty;
      } else {
        items.push({ sku, qty });
      }
    },
    list() {
      return items.map((i) => ({ ...i }));
    },
    count() {
      return items.reduce((total, i) => total + i.qty, 0);
    },
  };
}
