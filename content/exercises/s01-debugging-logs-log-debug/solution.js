export function sum(numbers) {
  let total = 0;
  for (const n of numbers) {
    total = total + n;
    console.log('after adding', n, 'the total is', total);
  }
  return total;
}
