// The capstone run data. Read it. Do not change it.
// outcome: 'passed', 'failed', 'flaky' (failed first, then passed on a retry) or 'skipped'.
export const runData = [
  { id: 'r01', area: 'shipping-total', outcome: 'passed', note: 'small cart: shipping 5, total 30' },
  { id: 'r02', area: 'shipping-total', outcome: 'passed', note: 'exactly 50: free shipping' },
  { id: 'r03', area: 'shipping-total', outcome: 'passed', note: '49.99: shipping 5' },
  { id: 'r04', area: 'shipping-total', outcome: 'flaky', note: 'UI total: failed once, passed on the retry' },
  { id: 'r05', area: 'place-order', outcome: 'passed', note: 'UI: order placed, confirmation shown' },
  { id: 'r06', area: 'double-submit', outcome: 'failed', note: 'two orders were made, expected one' },
  { id: 'r07', area: 'double-submit', outcome: 'passed', note: 'cart is empty after the first send' },
  { id: 'r08', area: 'confirmation-total', outcome: 'passed', note: 'confirmation total equals checkout total' },
  { id: 'r09', area: 'address-validation', outcome: 'passed', note: 'empty address gives 422' },
  { id: 'r10', area: 'address-validation', outcome: 'passed', note: 'postcode with 3 characters gives 422' },
  { id: 'r11', area: 'address-validation', outcome: 'skipped', note: 'long street test: the maximum length was not agreed' },
];

// Risk scores from lesson 1. Used by the release rule.
export const riskScores = {
  'shipping-total': 20,
  'double-submit': 15,
  'confirmation-total': 12,
  'address-validation': 12,
  'place-order': 10,
};

// Area status: 'red' if any test in the area failed. Otherwise 'yellow' if any test is flaky or skipped. Otherwise 'green'.
// Release advice: 'hold' if an area with a score of 12 or more is red.
//   Otherwise 'go-with-notes' if any area is red or yellow. Otherwise 'go'.

export const summary = {
  total: 11,
  passed: 8,
  failed: 1,
  flaky: 1,
  skipped: 1,
  areaStatus: {
    'shipping-total': 'yellow',
    'place-order': 'green',
    'double-submit': 'red',
    'confirmation-total': 'green',
    'address-validation': 'yellow',
  },
  failedIds: ['r06'],
  releaseAdvice: 'hold',
};
