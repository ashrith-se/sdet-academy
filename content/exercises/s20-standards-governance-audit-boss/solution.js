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

export const problemIds = [
  'floating-version',
  'committed-secret',
  'no-owner',
  'bad-file-names',
  'no-onboarding-doc',
  'no-review-rule',
  'caret-with-lockfile',
];

export const answer = {
  findings: [
    { problemId: 'floating-version', evidence: 'latest', fix: 'Pin exact versions in package.json', measure: { baseline: 2, target: 0, unit: 'unpinned packages' } },
    { problemId: 'committed-secret', evidence: '.env', fix: 'Remove .env from git and use the secret store', measure: { baseline: 2, target: 0, unit: 'secrets in the repository' } },
    { problemId: 'no-owner', evidence: 'tests/payments', fix: 'Add every folder to the owners file', measure: { baseline: 3, target: 0, unit: 'folders without an owner' } },
    { problemId: 'bad-file-names', evidence: 'Test1.js', fix: 'Rename files to the team rule', measure: { baseline: 3, target: 0, unit: 'badly named files' } },
    { problemId: 'no-onboarding-doc', evidence: 'README.md', fix: 'Add a How to run section', measure: { baseline: 120, target: 30, unit: 'minutes to first run' } },
    { problemId: 'no-review-rule', evidence: '0', fix: 'Require one approval from another person', measure: { baseline: 0, target: 1, unit: 'required approvals' } },
  ],
};
