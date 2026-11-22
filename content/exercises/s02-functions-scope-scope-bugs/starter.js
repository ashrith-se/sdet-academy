// Debug mission: two broken helpers.
export function grade(score) {
  if (score >= 50) {
    const label = 'pass';
  } else {
    const label = 'fail';
  }
  return label;
}

export function total(a, b) {
  a + b;
}
