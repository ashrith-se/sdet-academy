export function average(numbers) {
  let sum = 0;
  for (const n of numbers) {
    const value = Number(n);
    if (Number.isNaN(value)) throw new Error("Not a number: " + n);
    sum += value;
  }
  return numbers.length === 0 ? 0 : sum / numbers.length;
}
