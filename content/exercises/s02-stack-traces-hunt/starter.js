// Debug mission: read the trace and fix both problems.
export function checkout(cart) {
  return summarize(cart.items);
}

function summarize(items) {
  return items.map(priceLine).join('\n');
}

function priceLine(item) {
  return `${item.name}: ${item.price.toFixed(2)}`;
}
