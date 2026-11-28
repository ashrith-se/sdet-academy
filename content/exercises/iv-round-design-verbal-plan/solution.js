// Round task 2: review a test plan that a teammate wrote. All data is made up.
// Feature: a gift card at checkout. The plan has four problems. Find them and fix them.
//
// Facts you can trust:
//   - The test time budget is 25 minutes.
//   - Slow end-to-end tests (level 'e2e') may use at most half of the planned minutes.
//   - 'giftcard-provider' is an outside organization. It is slow and it charges money for each call. Fake it in tests.
//   - 'orders-api' is our own server. It runs on the local machine. Test against the real one.
//   - The practice app can be put back to its start with POST /__reset.
export const tests = [
  { id: 'unit-balance', level: 'unit', minutes: 2 },
  { id: 'unit-cents', level: 'unit', minutes: 2 },
  { id: 'api-max-cards', level: 'api', minutes: 4 },
  { id: 'api-expired', level: 'api', minutes: 4 },
  { id: 'e2e-apply', level: 'e2e', minutes: 12 },
  { id: 'e2e-error', level: 'e2e', minutes: 10 },
  { id: 'e2e-full-order', level: 'e2e', minutes: 15 },
];

export const plan = {
  selected: ['unit-balance', 'unit-cents', 'api-max-cards', 'api-expired', 'e2e-apply'],
  totalMinutes: 24,
  mocked: ['giftcard-provider'],
  dataPlan: { cleanup: 'After every test, call POST /__reset to put the practice app back to its start.' },
  claim: 'This plan covers the main risks of the gift card feature. It does not cover error messages on the page.',
};
