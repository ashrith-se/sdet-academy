// Debug mission: a custom assertion for the cart count.
export function assertCount(actual, expected, label) {
  if (actual !== expected) {
    const message = `${label}: expected ${expected} but got ${actual}`;
    // 👉 YOUR TURN: this builds a good message. Then it only prints it. Is that enough to fail a test?
    console.log(message);
  }
}
