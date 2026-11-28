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

export const scores = {
  'shipping-total': 20,
  'double-submit': 15,
  'confirmation-total': 12,
  'address-validation': 12,
  'place-order': 10,
  'error-message': 9,
  'order-history': 6,
};

export const answer = {
  top3: ['shipping-total', 'double-submit', 'confirmation-total'],
  mustTest: ['shipping-total', 'double-submit', 'confirmation-total', 'address-validation'],
};
