export function checkout(prices) {
  let total = 0;
  for (const price of prices) {
    total = total + price;
  }
  // 👉 YOUR TURN: change the label 'TODO' to 'total:'
  console.log('TODO', total);
  return total;
}
