// Debug mission: a custom assertion for the cart count.
export function assertCount(actual, expected, label) {
  if (actual !== expected) {
    const message = `${label}: expected ${expected} but got ${actual}`;
    throw new Error(message);
  }
}
