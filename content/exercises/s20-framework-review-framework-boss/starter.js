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

// The menu of problem names. One of them is NOT a real problem here.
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

// 👉 YOUR TURN: add at least five findings, highest risk score first. Example shape:
// { problemId: 'single-worker', evidence: 'workers: 1', fix: 'Run four workers', measure: { baseline: 42, target: 12, unit: 'minutes per run' } }
export const answer = {
  findings: [],
};
