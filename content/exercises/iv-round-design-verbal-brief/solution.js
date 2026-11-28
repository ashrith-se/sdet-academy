// Round task 3 (boss): a design answer for a new feature. All data is made up.
// Feature: a gift card at checkout. You have 25 minutes of test time. Write your design answer in the object `answer`.
//
// Facts you can trust:
//   - 'giftcard-provider' is an outside organization. It is slow and it charges money for each call. Fake it in tests.
//   - 'orders-api' is our own server. It runs on the local machine. Test against the real one.
//   - The practice app can be put back to its start with POST /__reset.
export const areas = [
  { id: 'balance-rules', likelihood: 4, impact: 5 },
  { id: 'card-limit-rule', likelihood: 3, impact: 4 },
  { id: 'provider-outage', likelihood: 2, impact: 5 },
  { id: 'expiry', likelihood: 3, impact: 3 },
  { id: 'page-messages', likelihood: 4, impact: 2 },
];

export const candidateTests = [
  { id: 't-balance-unit', area: 'balance-rules', level: 'unit', minutes: 2, flakyPercent: 0 },
  { id: 't-balance-api', area: 'balance-rules', level: 'api', minutes: 5, flakyPercent: 1 },
  { id: 't-limit-api', area: 'card-limit-rule', level: 'api', minutes: 4, flakyPercent: 1 },
  { id: 't-limit-e2e', area: 'card-limit-rule', level: 'e2e', minutes: 11, flakyPercent: 6 },
  { id: 't-outage-api', area: 'provider-outage', level: 'api', minutes: 5, flakyPercent: 2 },
  { id: 't-outage-e2e', area: 'provider-outage', level: 'e2e', minutes: 13, flakyPercent: 4 },
  { id: 't-expiry-api', area: 'expiry', level: 'api', minutes: 4, flakyPercent: 1 },
  { id: 't-messages-e2e', area: 'page-messages', level: 'e2e', minutes: 9, flakyPercent: 5 },
];

export const budgetMinutes = 25;

export const answer = {
  selected: ['t-balance-unit', 't-balance-api', 't-limit-api', 't-outage-api', 't-expiry-api'],
  totalMinutes: 20,
  mocked: ['giftcard-provider'],
  realLocal: ['orders-api'],
  dataPlan: {
    setup: 'Each test makes its own order and its own gift card code through the orders-api before it starts.',
    cleanup: 'After every test, call POST /__reset to put the practice app back to its start.',
  },
  tradeOffs: [
    { choice: 'I chose api tests for the card rules and no end-to-end test for them.', benefit: 'The suite is fast and has very little flakiness.', cost: 'No test proves that the real page shows the right words.' },
    { choice: 'I fake the gift card provider in every test.', benefit: 'Tests are fast, free and the same on every run.', cost: 'A real change in the provider answer would not be found by these tests.' },
  ],
  knownGaps: [{ areaId: 'page-messages', reason: 'Low impact, and the only test for it is slow and flaky. A manual check covers it for now.' }],
  outline: [
    { section: 'context', minutes: 1 },
    { section: 'risks', minutes: 1 },
    { section: 'approach', minutes: 1 },
    { section: 'trade-offs', minutes: 1 },
    { section: 'limits', minutes: 1 },
  ],
  opening: 'I chose 5 tests that take 20 minutes. They cover the three biggest risks first.',
};
