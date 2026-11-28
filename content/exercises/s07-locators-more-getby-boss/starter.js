// order-page.js - this shop marks its test hooks with data-qa, not data-testid.
// The page has:
//   <p>ORDER #1234 confirmed</p>      <- the line you want
//   <p>Order # pending</p>            <- a look-alike you do NOT want
//   <span data-qa="order-total">$42.00</span>

// The name of the attribute that getByTestId reads.
// 👉 YOUR TURN 1: change 'data-testid' to the attribute this shop uses.
export const testIdAttribute = 'data-testid';

export function total(page) {
  return page.getByTestId('order-total');
}

// 👉 YOUR TURN 2: match "ORDER #" followed by digits, in any case. Use a regular expression, not a string.
export function confirmation(page) {
  return page.getByText('order #');
}
