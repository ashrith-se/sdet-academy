// The nightly script counts failed tests and must give the exit code.
//   0 = success (nothing failed)
//   1 = failure (at least one test failed)
// Right now the build server shows a green tick even when tests fail.
export function exitCodeFor(failedCount) {
  if (failedCount > 0) {
    // 👉 YOUR TURN: some tests failed. Which exit code means failure?
    return 0;
  }
  // 👉 YOUR TURN: nothing failed. Which exit code means success?
  return 1;
}
