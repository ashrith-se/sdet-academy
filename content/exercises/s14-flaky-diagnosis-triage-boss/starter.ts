// A. The checkout test fails 10 of 10 runs. The orders API answers with status 500.
// B. The signup test fails 2 of 10 runs and passes on a retry. It uses a fixed 1 second sleep.
// C. Every test failed once at 02:00 because the build machine lost its network. Later runs are fine.
// D. The footer link test fails 10 of 10 runs. The link points to a page that does not exist (404).
export const order: string[] = [
  // 👉 YOUR TURN: write 'A', 'B', 'C' and 'D' in the order you would fix them.
];
