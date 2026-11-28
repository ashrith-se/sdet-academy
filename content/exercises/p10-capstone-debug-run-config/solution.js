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
      { name: 'firefox', use: { browserName: 'firefox' } },
      { name: 'webkit', use: { browserName: 'webkit' } },
    ],
    fullyParallel: true,
    workers: isCI ? 4 : 1,
    retries: isCI ? 2 : 0,
  };
}

export const academyRuns = { browsers: ['chromium'], workers: 1, retries: 0 };
