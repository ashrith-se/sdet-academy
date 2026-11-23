// Adds up the prices of a cart. One log line is printed for each item.
export function cartTotal(prices: number[]): number {
  let total = 0;
  for (const price of prices) {
    total = total + price;
    console.log(`after adding ${price}: total is ${total}`);
  }
  return total;
}
