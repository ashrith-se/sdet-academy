// run-test.js - a tiny test runner that a teammate wrote.
// runTest runs the test body, then it runs the cleanup.
// Playwright does the same job for you with afterEach.
export async function runTest(
  body,
  cleanup,
) {
  // 👉 YOUR TURN: when body throws an error, the next line never runs and the cleanup is skipped.
  // Make the cleanup run every time, and keep the error.
  await body();
  await cleanup();
}
