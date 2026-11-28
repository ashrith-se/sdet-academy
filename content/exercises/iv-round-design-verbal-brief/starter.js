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

// 👉 YOUR TURN: fill in every part. Use ids from the lists above.
export const answer = {
  // Test ids. Rules: the total time is at most 25 minutes. Every area with a risk score (likelihood x impact) of 10 or more has a test.
  // The area with the highest score has tests at two different levels. The flaky percentages add up to 6 or less. End-to-end tests take half of the minutes or less.
  selected: [],
  // The total of the minutes of your selected tests. Work it out.
  totalMinutes: 0,
  // What you fake in tests, and what you test for real on the local machine.
  mocked: [],
  realLocal: [],
  // How data is made and cleaned up. One sentence each.
  dataPlan: { setup: '', cleanup: '' },
  // Two or more choices you made. Each has a benefit and a cost.
  tradeOffs: [
    // { choice: '...', benefit: '...', cost: '...' }
  ],
  // One entry { areaId, reason } for every area that has no selected test.
  knownGaps: [],
  // The order of your spoken answer. Use these five sections in this order: context, risks, approach, trade-offs, limits.
  // Give each section whole minutes. The five numbers add up to 5.
  outline: [
    // { section: 'context', minutes: 1 }
  ],
  // The first sentence you say. At most 30 words. It names the number of tests and the total minutes, as digits.
  opening: '',
};
