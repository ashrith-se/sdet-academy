// Debug mission: a custom assertion for the cart count.
export function assertCount(actual: number, expected: number, label: string): void {
  if (actual !== expected) {
    const message = `${label}: expected ${expected} but got ${actual}`;
    // 👉 YOUR TURN: this builds a good message. Then it only prints it. Is that enough to fail a test?
    console.log(message);
  }
}
