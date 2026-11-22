export function cartTotal(prices) {
  let total = 0;
  for (const price of prices) {
    total += Number(price);
  }
  return Math.round(total * 100) / 100;
}
