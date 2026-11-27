// Supplied facts about a small test repository. Read them. Do not change them.
export const repo = {
  dependencies: { '@playwright/test': 'latest', dotenv: '16.4.5' },
  devDependencies: { eslint: '^9.0.0', typescript: '5.9.3', 'html-reporter': '*' },
  hasLockfile: true,
  trackedFiles: ['.env', 'README.md', 'playwright.config.js', 'tests/checkout-pay.spec.js', 'tests/login.spec.js', 'tests/Test1.js', 'tests/new test final.spec.js', 'tests/Search Copy.spec.js'],
  envFileLines: ['API_TOKEN=fake-token-1', 'DB_PASSWORD=fake-password-2'],
  folders: ['tests/checkout', 'tests/login', 'tests/payments', 'tests/search', 'tests/orders'],
  owners: { 'tests/checkout': 'ana', 'tests/login': 'bo' },
  readmeSections: ['What this is'],
  mergeRules: { requiredApprovals: 0, requireGreenTests: true },
  measures: {
    unpinnedPackages: 2,
    secretsInRepo: 2,
    foldersWithoutOwner: 3,
    badFileNames: 3,
    minutesToFirstRun: 120,
    requiredApprovals: 0,
  },
};

// The menu of problem names. One of them is NOT a real problem in this repo.
export const problemIds = [
  'floating-version',
  'committed-secret',
  'no-owner',
  'bad-file-names',
  'no-onboarding-doc',
  'no-review-rule',
  'caret-with-lockfile',
];

// 👉 YOUR TURN: add at least five findings. Example shape:
// { problemId: 'floating-version', evidence: 'latest', fix: 'Pin exact versions', measure: { baseline: 2, target: 0, unit: 'unpinned packages' } }
export const answer = {
  findings: [],
};
