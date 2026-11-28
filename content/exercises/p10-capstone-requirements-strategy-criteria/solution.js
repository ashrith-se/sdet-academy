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
  notTestable: ['R9', 'R10'],
  questions: [
    { reqId: 'R9', question: 'How many seconds may the page take to show the confirmation?' },
    { reqId: 'R10', question: 'Which security rules must checkout follow, for example about passwords and other users orders?' },
  ],
  examples: [
    { name: 'small cart', subtotal: 25, shipping: 5, total: 30 },
    { name: 'big cart', subtotal: 54, shipping: 0, total: 54 },
    { name: 'exactly fifty', subtotal: 50, shipping: 0, total: 50 },
    { name: 'one cent under fifty', subtotal: 49.99, shipping: 5, total: 54.99 },
  ],
  postcodes: [
    { value: 'TE1', valid: false },
    { value: 'TE1 1ST', valid: true },
    { value: 'TE1*1ST', valid: false },
  ],
};
