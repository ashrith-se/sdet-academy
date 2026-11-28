// Round task 1: choose the test level for each check of a new feature. All data is made up.
// Feature: a gift card at checkout. The customer types a gift card code. The shop takes the card value off the total.
//
// The three levels:
//   'unit' = tests one small function. No network and no page. Very fast.
//   'api'  = sends a real request to the shop server and reads the answer. Fast.
//   'e2e'  = end to end: opens the real page in a browser and clicks. Slow, and the most likely to be flaky.
//
// Use the lowest level that can still find the problem.
export const checks = [
  { id: 'balance-math', what: 'The function that subtracts a card value from a total gives 3000 - 500 = 2500.' },
  { id: 'max-two-cards', what: 'The server refuses a third gift card on one order with status 422.' },
  { id: 'banner-text', what: 'The page shows the words "Gift card applied" in green after the customer clicks Apply.' },
  { id: 'expired-code', what: 'The server answers status 410 and the code CARD_EXPIRED for an old card.' },
  { id: 'dollars-to-cents', what: 'The function that turns the text "12.50" into 1250 cents.' },
];

// 👉 YOUR TURN: replace each 'TODO' with 'unit', 'api' or 'e2e'.
export const answer = {
  'balance-math': 'TODO',
  'max-two-cards': 'TODO',
  'banner-text': 'TODO',
  'expired-code': 'TODO',
  'dollars-to-cents': 'TODO',
};
