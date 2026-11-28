// The risk areas of Checkout v1. Read them. Do not change the likelihood or the impact.
// Both numbers go from 1 (low) to 5 (high).
export const areas = [
  { id: 'shipping-total', reqs: ['R2', 'R3'], likelihood: 4, impact: 5 },
  { id: 'double-submit', reqs: ['R5'], likelihood: 3, impact: 5 },
  { id: 'confirmation-total', reqs: ['R6'], likelihood: 3, impact: 4 },
  { id: 'address-validation', reqs: ['R4'], likelihood: 4, impact: 3 },
  { id: 'place-order', reqs: ['R1'], likelihood: 2, impact: 5 },
  { id: 'error-message', reqs: ['R8'], likelihood: 3, impact: 3 },
  { id: 'order-history', reqs: ['R7'], likelihood: 2, impact: 3 },
];

// 👉 YOUR TURN 1: risk score = likelihood x impact. Replace each 0 with the score.
export const scores = {
  'shipping-total': 0,
  'double-submit': 0,
  'confirmation-total': 0,
  'address-validation': 0,
  'place-order': 0,
  'error-message': 0,
  'order-history': 0,
};

export const answer = {
  // 👉 YOUR TURN 2: the three areas with the highest score, highest first.
  // If two areas have the same score, the one with the higher impact comes first.
  top3: [],
  // 👉 YOUR TURN 3: every area with a score of 12 or more. The order does not matter.
  mustTest: [],
};
