// Supplied facts. Read them. Do not change them.
// Risk scores from the last exercise: shipping-total 20, double-submit 15, confirmation-total 12,
// address-validation 12, place-order 10, error-message 9, order-history 6.
export const areas = [
  { id: 'shipping-total', score: 20 },
  { id: 'double-submit', score: 15 },
  { id: 'confirmation-total', score: 12 },
  { id: 'address-validation', score: 12 },
  { id: 'place-order', score: 10 },
  { id: 'error-message', score: 9 },
  { id: 'order-history', score: 6 },
];

// Testable requirements: R1 to R8. Each test lists the areas and the requirements it covers.
export const candidateTests = [
  { id: 't-total-unit', level: 'unit', minutes: 2, areas: ['shipping-total'], reqs: ['R2', 'R3'] },
  { id: 't-total-api', level: 'api', minutes: 4, areas: ['shipping-total'], reqs: ['R2', 'R3'] },
  { id: 't-total-ui', level: 'e2e', minutes: 9, areas: ['shipping-total', 'place-order'], reqs: ['R1', 'R2', 'R3'] },
  { id: 't-double-api', level: 'api', minutes: 5, areas: ['double-submit'], reqs: ['R5'] },
  { id: 't-double-ui', level: 'e2e', minutes: 12, areas: ['double-submit'], reqs: ['R5'] },
  { id: 't-confirm-ui', level: 'e2e', minutes: 14, areas: ['place-order', 'confirmation-total'], reqs: ['R1', 'R6'] },
  { id: 't-confirm-api', level: 'api', minutes: 5, areas: ['confirmation-total'], reqs: ['R6'] },
  { id: 't-address-api', level: 'api', minutes: 4, areas: ['address-validation'], reqs: ['R4'] },
  { id: 't-address-ui', level: 'e2e', minutes: 8, areas: ['address-validation'], reqs: ['R4'] },
  { id: 't-place-api', level: 'api', minutes: 4, areas: ['place-order'], reqs: ['R1'] },
  { id: 't-error-mock', level: 'e2e', minutes: 6, areas: ['error-message'], reqs: ['R8'] },
  { id: 't-history-api', level: 'api', minutes: 4, areas: ['order-history'], reqs: ['R7'] },
];

export const budgetMinutes = 30;

// 👉 YOUR TURN: write your test plan.
export const plan = {
  // Test ids from candidateTests.
  selected: [],
  // The sum of the minutes of your selected tests.
  minutesUsed: 0,
  // One entry for each area with no selected test: { areaId, reason }. Give a short reason.
  knownGaps: [],
  // The requirement ids (R1 to R8) that none of your selected tests covers.
  uncoveredRequirements: [],
  // At least two sentences about what you assumed. Example: what you do not know about the shop.
  assumptions: [],
};
