// The Checkout button must work only when BOTH are true:
//   1. the user is logged in
//   2. the cart has at least one item
export function canCheckout(loggedIn, itemCount) {
  // 👉 YOUR TURN: this says "or". Change || to &&
  return loggedIn || itemCount > 0;
}
