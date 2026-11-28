// order-page.js - this shop marks its test hooks with data-qa, not data-testid.
// The page has:
//   <p>ORDER #1234 confirmed</p>      <- the line you want
//   <p>Order # pending</p>            <- a look-alike you do NOT want
//   <span data-qa="order-total">$42.00</span>

// The name of the attribute that getByTestId reads.
export const testIdAttribute = 'data-qa';

export function total(page) {
  return page.getByTestId('order-total');
}

export function confirmation(page) {
  return page.getByText(/order #\d+/i);
}
