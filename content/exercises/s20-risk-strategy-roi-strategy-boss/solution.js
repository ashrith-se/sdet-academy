// Supplied facts about the practice shop. Read them. Do not change them.
export const areas = [
  { id: 'checkout', likelihood: 4, impact: 5 },
  { id: 'login', likelihood: 3, impact: 5 },
  { id: 'search', likelihood: 4, impact: 3 },
  { id: 'cart', likelihood: 3, impact: 4 },
  { id: 'orders-history', likelihood: 2, impact: 3 },
  { id: 'address-form', likelihood: 3, impact: 2 },
  { id: 'profile', likelihood: 2, impact: 2 },
  { id: 'promo-banner', likelihood: 2, impact: 1 },
];

export const candidateTests = [
  { id: 't-checkout-api', area: 'checkout', level: 'api', minutes: 5 },
  { id: 't-checkout-ui', area: 'checkout', level: 'e2e', minutes: 12 },
  { id: 't-login-api', area: 'login', level: 'api', minutes: 4 },
  { id: 't-login-ui', area: 'login', level: 'e2e', minutes: 10 },
  { id: 't-search-api', area: 'search', level: 'api', minutes: 3 },
  { id: 't-search-ui', area: 'search', level: 'e2e', minutes: 9 },
  { id: 't-cart-unit', area: 'cart', level: 'unit', minutes: 2 },
  { id: 't-cart-ui', area: 'cart', level: 'e2e', minutes: 11 },
  { id: 't-orders-api', area: 'orders-history', level: 'api', minutes: 4 },
  { id: 't-address-ui', area: 'address-form', level: 'e2e', minutes: 7 },
  { id: 't-profile-ui', area: 'profile', level: 'e2e', minutes: 8 },
  { id: 't-banner-ui', area: 'promo-banner', level: 'e2e', minutes: 6 },
];

export const budgetMinutes = 40;

export const roiInputs = {
  manualMinutesPerRun: 45,
  automatedMinutesPerRun: 3,
  runsPerMonth: 20,
  buildHours: 40,
  maintenanceHoursPerMonth: 4,
};

export const answer = {
  selected: ['t-checkout-api', 't-checkout-ui', 't-login-api', 't-login-ui', 't-search-api', 't-cart-unit', 't-orders-api'],
  knownGaps: [
    { areaId: 'address-form', reason: 'Low score. A defect here is visible and easy to fix.' },
    { areaId: 'profile', reason: 'Low score. No money or login is at risk.' },
    { areaId: 'promo-banner', reason: 'Lowest score. Only decoration is affected.' },
  ],
  roi: { breakEvenMonths: 4 },
};
