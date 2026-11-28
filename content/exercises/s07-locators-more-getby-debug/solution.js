// pay.js - a helper that finds the Pay button on the checkout page.
// The page has two buttons: "Pay now" and "Payment methods".

export function payButton(page) {
  return page.getByText('Pay now', { exact: true });
}
