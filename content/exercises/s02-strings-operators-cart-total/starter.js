// Debug mission: this returns wrong totals. Why?
export function cartTotal(prices) {
  let total = 0;
  for (const price of prices) {
    total += price;
  }
  return total;
}
