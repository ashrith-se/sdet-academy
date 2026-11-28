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

export const answer = {
  total: 14,
  passed: 8,
  failed: 2,
  flaky: 2,
  skipped: 2,
  retriesUsed: 7,
  passRatePercent: 66,
  verdict: 'red',
  failedIds: ['chromium-T04', 'firefox-T04'],
  flakyIds: ['chromium-T05', 'firefox-T03'],
};
