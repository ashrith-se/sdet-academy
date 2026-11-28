// Checkout v1: the one-page requirement. Read it. Do not change it.
export const requirement = [
  { id: 'R1', text: 'A signed-in user can place an order from a cart with at least one item.' },
  { id: 'R2', text: 'Shipping costs $5.00 when the subtotal is under $50.00. Otherwise shipping is free.' },
  { id: 'R3', text: 'The order total is the subtotal plus shipping.' },
  { id: 'R4', text: 'The address needs a full name, a street, a city, a postcode and a country. The postcode has 4 to 10 letters, digits, spaces or dashes.' },
  { id: 'R5', text: 'Pressing Place order twice makes only one order.' },
  { id: 'R6', text: 'The confirmation page shows the same total as the checkout page.' },
  { id: 'R7', text: 'The new order appears in the order history.' },
  { id: 'R8', text: 'When the server fails, the page shows a clear error message and a Retry button.' },
  { id: 'R9', text: 'Checkout should feel fast and easy to use.' },
  { id: 'R10', text: 'Checkout must be secure.' },
];

export const answer = {
  // Part 1: two requirements cannot be tested as they are written. List their ids, for example ['R3', 'R4'].
  // 👉 YOUR TURN 1
  notTestable: [],

  // Part 2: for each of those two, write one question for the product owner.
  // A good question asks for a number or a rule. It ends with a question mark.
  // Example shape: { reqId: 'R3', question: 'What is the exact rule for this?' }
  // 👉 YOUR TURN 2
  questions: [],

  // Part 3: worked examples. Use R2 and R3. Money is in dollars.
  // 👉 YOUR TURN 3: replace each 0 with the shipping and the total that a correct checkout shows.
  examples: [
    { name: 'small cart', subtotal: 25, shipping: 0, total: 0 },
    { name: 'big cart', subtotal: 54, shipping: 0, total: 0 },
    { name: 'exactly fifty', subtotal: 50, shipping: 0, total: 0 },
    { name: 'one cent under fifty', subtotal: 49.99, shipping: 0, total: 0 },
  ],

  // Part 4: use R4. Is each postcode allowed? Use true or false.
  // 👉 YOUR TURN 4: replace each null.
  postcodes: [
    { value: 'TE1', valid: null },
    { value: 'TE1 1ST', valid: null },
    { value: 'TE1*1ST', valid: null },
  ],
};
