// The real numbers. Do not change them.
export const metrics = {
  runMinutes: 42,
  flakyRatePercent: 5,
  hoursSavedPerMonth: 14,
  uncoveredAreas: ['profile', 'promo-banner'],
};

// A short status note for a manager. Every number must be a real number from metrics.
export const note = {
  audience: 'manager',
  claims: [
    { metric: 'runMinutes', value: 42, unit: 'minutes per run' },
    { metric: 'flakyRatePercent', value: 5, unit: 'percent of tests' },
    { metric: 'hoursSavedPerMonth', value: 14, unit: 'hours per month' },
  ],
  knownGaps: ['profile', 'promo-banner'],
};
