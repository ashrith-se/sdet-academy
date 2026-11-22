export function checkout(prices) {
  let total = 0;
  for (const price of prices) {
    total = total + price;
  }
  console.log('total:', total);
  return total;
}
