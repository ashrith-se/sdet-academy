export function grade(score) {
  let label;
  if (score >= 50) {
    label = 'pass';
  } else {
    label = 'fail';
  }
  return label;
}

export function total(a, b) {
  return a + b;
}
