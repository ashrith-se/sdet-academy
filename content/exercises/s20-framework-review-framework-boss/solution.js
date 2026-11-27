// Supplied facts about a test framework. Read them. Do not change them.
export const framework = {
  testCount: 40,
  configLines: [
    'workers: 1',
    'retries: process.env.CI ? 2 : 0',
    "trace: 'off'",
    "reporter: 'list'",
    "token: 'fake-token-abc'",
  ],
  testFacts: {
    sleepFunction: 'waitForTimeout',
    sleepCalls: 14,
    sharedLoginFunction: 'loginViaUi',
    testsThatCallIt: 38,
  },
  quarantine: [{ test: 'search: autocomplete', owner: null, ticket: null }],
  measures: {
    sleepCalls: 14,
    testsWithUiLogin: 38,
    quarantineWithoutOwner: 1,
    runMinutes: 42,
    failuresWithTrace: 0,
    secretsInConfig: 1,
    publishedReports: 0,
  },
  riskScores: {
    'secret-in-config': 20,
    'sleeps-in-tests': 16,
    'ui-login-every-test': 12,
    'single-worker': 12,
    'quarantine-no-owner': 9,
    'no-trace': 8,
    'list-reporter-only': 6,
  },
};

export const problemIds = [
  'secret-in-config',
  'sleeps-in-tests',
  'ui-login-every-test',
  'single-worker',
  'quarantine-no-owner',
  'no-trace',
  'list-reporter-only',
  'retries-in-ci',
];

export const answer = {
  findings: [
    { problemId: 'secret-in-config', evidence: "token: 'fake-token-abc'", fix: 'Read the token from a secret store', measure: { baseline: 1, target: 0, unit: 'secrets in the config file' } },
    { problemId: 'sleeps-in-tests', evidence: 'waitForTimeout', fix: 'Replace sleeps with web-first assertions', measure: { baseline: 14, target: 0, unit: 'sleep calls' } },
    { problemId: 'ui-login-every-test', evidence: 'loginViaUi', fix: 'Log in once and reuse the saved state', measure: { baseline: 38, target: 1, unit: 'tests that log in through the page' } },
    { problemId: 'single-worker', evidence: 'workers: 1', fix: 'Run four workers in parallel', measure: { baseline: 42, target: 12, unit: 'minutes per run' } },
    { problemId: 'quarantine-no-owner', evidence: 'search: autocomplete', fix: 'Give the entry an owner and a ticket', measure: { baseline: 1, target: 0, unit: 'quarantine entries without an owner' } },
    { problemId: 'no-trace', evidence: "trace: 'off'", fix: 'Keep a trace on the first retry', measure: { baseline: 0, target: 100, unit: 'percent of failures with a trace' } },
    { problemId: 'list-reporter-only', evidence: "reporter: 'list'", fix: 'Add an HTML report and publish it', measure: { baseline: 0, target: 1, unit: 'published reports per run' } },
  ],
};
