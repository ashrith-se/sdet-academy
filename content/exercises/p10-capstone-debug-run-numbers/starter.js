// A test report from a team run. It has the shape of the Playwright JSON report, made smaller. Read it. Do not change it.
// status: 'expected' = passed, 'unexpected' = failed, 'flaky' = failed first and then passed on a retry, 'skipped' = did not run.
// results: one entry for each try. retry 0 is the first try. retry 1 is the first retry.
export const report = [
  { id: 'chromium-T01', status: 'expected', results: [{ retry: 0, status: 'passed' }] },
  { id: 'chromium-T02', status: 'expected', results: [{ retry: 0, status: 'passed' }] },
  { id: 'chromium-T03', status: 'expected', results: [{ retry: 0, status: 'passed' }] },
  { id: 'chromium-T04', status: 'unexpected', results: [{ retry: 0, status: 'failed' }, { retry: 1, status: 'failed' }, { retry: 2, status: 'failed' }] },
  { id: 'chromium-T05', status: 'flaky', results: [{ retry: 0, status: 'failed' }, { retry: 1, status: 'passed' }] },
  { id: 'chromium-T06', status: 'skipped', results: [{ retry: 0, status: 'skipped' }] },
  { id: 'chromium-T07', status: 'expected', results: [{ retry: 0, status: 'passed' }] },
  { id: 'firefox-T01', status: 'expected', results: [{ retry: 0, status: 'passed' }] },
  { id: 'firefox-T02', status: 'expected', results: [{ retry: 0, status: 'passed' }] },
  { id: 'firefox-T03', status: 'flaky', results: [{ retry: 0, status: 'failed' }, { retry: 1, status: 'failed' }, { retry: 2, status: 'passed' }] },
  { id: 'firefox-T04', status: 'unexpected', results: [{ retry: 0, status: 'failed' }, { retry: 1, status: 'failed' }, { retry: 2, status: 'failed' }] },
  { id: 'firefox-T05', status: 'expected', results: [{ retry: 0, status: 'passed' }] },
  { id: 'firefox-T06', status: 'skipped', results: [{ retry: 0, status: 'skipped' }] },
  { id: 'firefox-T07', status: 'expected', results: [{ retry: 0, status: 'passed' }] },
];

// 👉 YOUR TURN: read the report and write the honest numbers. You may count by hand.
// Or you may write code that counts. The checks only look at the values in `answer`.
export const answer = {
  total: 0, // all tests in the report
  passed: 0, // tests that passed on the first try (status 'expected')
  failed: 0, // tests that still failed after all retries (status 'unexpected')
  flaky: 0, // tests that failed and then passed on a retry
  skipped: 0, // tests that did not run
  retriesUsed: 0, // tries with a retry number above 0, counted over all tests
  passRatePercent: 0, // passed / (total - skipped) x 100, rounded DOWN to a whole number
  verdict: '', // 'green' when nothing failed, otherwise 'red'
  failedIds: [], // the ids of the failed tests
  flakyIds: [], // the ids of the flaky tests
};
