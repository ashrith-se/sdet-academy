// A Playwright configuration is a plain object. This function builds one.
// The team plan, in plain words:
//   - test in three browsers: chromium, firefox and webkit
//   - tests inside one file may run at the same time
//   - on the CI server (isCI is true): 4 workers and 2 retries
//   - on your own computer (isCI is false): 1 worker and no retries
export function makeConfig(isCI) {
  return {
    projects: [
      { name: 'chromium', use: { browserName: 'chromium' } },
      // 👉 YOUR TURN 1: add the other two projects. Copy the line above and change the two names.
    ],
    fullyParallel: false, // 👉 YOUR TURN 2: true or false?
    workers: 1, // 👉 YOUR TURN 3: 4 on CI, 1 on your computer. Use isCI ? 4 : 1
    retries: 0, // 👉 YOUR TURN 4: 2 on CI, 0 on your computer
  };
}

// 👉 YOUR TURN 5: be honest. What does the ACADEMY runner really use when it runs your test?
// Look at the lesson. Write the list of browsers, the number of workers and the number of retries.
export const academyRuns = { browsers: [], workers: 0, retries: 0 };
