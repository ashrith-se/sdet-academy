export function sum(numbers) {
  // 👉 YOUR TURN: a sum should start from nothing
  let total = 1;
  for (const n of numbers) {
    total = total + n;
    console.log('after adding', n, 'the total is', total);
  }
  return total;
}
