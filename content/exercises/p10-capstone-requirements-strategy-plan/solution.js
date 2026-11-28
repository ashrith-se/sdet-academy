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

export const plan = {
  selected: ['t-total-api', 't-total-ui', 't-double-api', 't-confirm-api', 't-address-api'],
  minutesUsed: 27,
  knownGaps: [
    { areaId: 'error-message', reason: 'Score 9. The budget ran out. A mocked error test is the first one to add next time.' },
    { areaId: 'order-history', reason: 'Lowest score of 6. A missing row is annoying, but no money is lost.' },
  ],
  uncoveredRequirements: ['R7', 'R8'],
  assumptions: [
    'I assume the shipping rule in R2 is the final rule and the product owner will not change it.',
    'I assume one API test and one end-to-end test are enough for the shipping and total, because the rule is simple.',
  ],
};
