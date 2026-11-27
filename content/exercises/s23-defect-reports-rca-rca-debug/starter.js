// The log of the failed test. Each line has an id.
export const log = [
  { id: 'L1', text: '10:00:01 GET /api/cart 200 total=100.00' },
  { id: 'L2', text: '10:00:02 POST /api/cart/promo code=SAVE10 applied' },
  { id: 'L3', text: '10:00:02 GET /api/cart 200 total=90.00' },
  { id: 'L4', text: '10:00:03 POST /api/cart/promo code=SAVE10 applied' },
  { id: 'L5', text: '10:00:03 GET /api/cart 200 total=80.00' },
  { id: 'L6', text: '10:00:04 TEST FAILED expected total 90.00 but got 80.00' },
];

// 👉 YOUR TURN: the note below only repeats the symptom. Fix cause, causeLogId and whys.
export const rca = {
  symptom: 'The cart total is 80.00 and not 90.00',
  symptomLogId: 'L6',
  cause: 'The cart total is 80.00 and not 90.00',
  causeLogId: 'L6',
  whys: ['The total is wrong', 'The total is wrong', 'The total is wrong'],
};
