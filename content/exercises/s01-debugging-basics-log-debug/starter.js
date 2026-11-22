// Symptom: average(["10", "20", "30"]) returns 34010 instead of 20.
export function average(numbers) {
  let sum = 0;
  for (const n of numbers) {
    sum += n;
  }
  return numbers.length === 0 ? 0 : sum / numbers.length;
}
