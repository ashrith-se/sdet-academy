// run-test.js - a tiny test runner that a teammate wrote.
// runTest runs the test body, then it runs the cleanup.
// Playwright does the same job for you with afterEach.
export async function runTest(
  body,
  cleanup,
) {
  try {
    await body();
  } finally {
    await cleanup();
  }
}
