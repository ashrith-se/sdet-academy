// Boss challenge: explain your framework. There is no step-by-step help.
export const files = [
  'tests/shop.spec.ts',
  'tests/login.spec.ts',
  'pages/shop-page.ts',
  'pages/login-page.ts',
  'components/nav-bar.ts',
  'fixtures/index.ts',
  'api/shop-api.ts',
  'playwright.config.ts',
  'docs/README.md',
];

export const decisions = [
  { id: 'api-setup', text: 'Tests create their data through the API, not through the pages.' },
  { id: 'page-objects', text: 'Every page has a page object, and tests never use selectors.' },
  { id: 'one-browser', text: 'The suite runs in Chromium only.' },
];

export const facts = [
  'The suite runs on a local computer and in a CI pipeline on every push.',
  'Only the Chromium browser is installed.',
  'Two tests wait with a fixed pause of 3 seconds.',
  'All data is made up. No real person is in it.',
];

export const weakSpots = [
  { id: 'chromium-only', text: 'Firefox and WebKit are never tested.' },
  { id: 'fixed-pauses', text: 'Some tests wait with a fixed pause.' },
  { id: 'no-ci', text: 'The suite does not run in a CI pipeline.' },
  { id: 'real-data', text: 'The tests use data of real people.' },
];

// 👉 YOUR TURN: write the four parts.
export const answer = {
  summary: '',
  layers: [
    { name: '', job: '', files: [] as string[] },
    { name: '', job: '', files: [] as string[] },
    { name: '', job: '', files: [] as string[] },
    { name: '', job: '', files: [] as string[] },
  ],
  tradeoff: { decisionId: '', option: '', cost: '', reason: '' },
  limitation: { weakSpotId: '', why: '', nextStep: '' },
};
