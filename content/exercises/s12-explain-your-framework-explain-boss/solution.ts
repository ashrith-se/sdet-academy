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

export const answer = {
  summary:
    'This framework tests a small shop. The tests say what a user does and what must be true. Pages and components know where things are. Fixtures give each test its tools, and the api layer sets up data fast.',
  layers: [
    { name: 'tests', job: 'The tests say what the user does and what must be true.', files: ['tests/shop.spec.ts', 'tests/login.spec.ts'] },
    { name: 'pages', job: 'Each page object knows where things are on one page.', files: ['pages/shop-page.ts', 'pages/login-page.ts'] },
    { name: 'components', job: 'A component is a part that many pages share, such as the menu.', files: ['components/nav-bar.ts'] },
    { name: 'fixtures', job: 'Fixtures give every test the tools it needs.', files: ['fixtures/index.ts'] },
    { name: 'api', job: 'The api layer talks to the server without a browser.', files: ['api/shop-api.ts'] },
    { name: 'config and docs', job: 'These files hold the settings and explain how to start.', files: ['playwright.config.ts', 'docs/README.md'] },
  ],
  tradeoff: {
    decisionId: 'api-setup',
    option: 'We create test data through the API and not through the pages.',
    cost: 'The set-up steps do not test the pages, so a broken form could go unnoticed.',
    reason: 'The set-up is much faster and fails less often, and the tests still check the pages.',
  },
  limitation: {
    weakSpotId: 'chromium-only',
    why: 'A bug that only appears in Firefox or Safari would reach users.',
    nextStep: 'Add a Firefox project and run the five main tests there.',
  },
};
