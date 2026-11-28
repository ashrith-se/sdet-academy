export function canCheckout(loggedIn, itemCount) {
  return loggedIn && itemCount > 0;
}
