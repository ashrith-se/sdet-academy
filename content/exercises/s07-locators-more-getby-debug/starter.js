// pay.js - a helper that finds the Pay button on the checkout page.
// The page has two buttons: "Pay now" and "Payment methods".

export function payButton(page) {
  // 👉 YOUR TURN: this locator matches BOTH buttons, so a click fails. Make it match only "Pay now".
  return page.getByText('Pay');
}
