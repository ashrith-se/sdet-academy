export function checkout(cart) {
  return summarize(cart.items ?? []);
}

function summarize(items) {
  return items.map(priceLine).join('\n');
}

function priceLine(item) {
  const price = item.price === undefined ? 'n/a' : item.price.toFixed(2);
  return `${item.name}: ${price}`;
}
