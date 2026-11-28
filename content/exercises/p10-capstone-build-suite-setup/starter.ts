// A robot that sets up its own data, uses the shop checkout API, and cleans up afterwards.
// The robot works. Your job is to say what a healthy shop answers.
const address = { fullName: 'Test Buyer', street: '1 Test Street', city: 'Testville', postcode: 'TE1 1ST', country: 'GB' };

async function call(base: string, method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

export async function observe(base: string) {
  // Set-up 1: start from a clean shop.
  await call(base, 'POST', '/__reset');
  // Set-up 2: log in and put 2 x "Test Pyramid Poster" ($12.50 each) in the cart.
  const login = await call(base, 'POST', '/api/login', { email: 'user@example.test', password: 'Password123!' });
  const token: string = login.body.token;
  await call(base, 'POST', '/api/cart', { productId: 1, qty: 2 }, token);

  // The checks.
  const preview = await call(base, 'GET', '/api/shop/checkout/preview', undefined, token);
  const refused = await call(base, 'POST', '/api/shop/checkout', { address: {} }, token);
  const placed = await call(base, 'POST', '/api/shop/checkout', { checkoutId: 'setup-1', address }, token);
  const shown = await call(base, 'GET', `/api/shop/orders/${placed.body.id}`, undefined, token);
  const history = await call(base, 'GET', '/api/shop/orders', undefined, token);

  // Clean-up: reset the shop, then look at the history again.
  await call(base, 'POST', '/__reset');
  const login2 = await call(base, 'POST', '/api/login', { email: 'user@example.test', password: 'Password123!' });
  const after = await call(base, 'GET', '/api/shop/orders', undefined, login2.body.token);

  return {
    previewShipping: preview.body.shipping as number,
    previewTotal: preview.body.total as number,
    emptyAddressStatus: refused.status,
    placedStatus: placed.status,
    shownTotal: shown.body.total as number,
    historyCount: history.body.orders.length as number,
    historyAfterCleanup: after.body.orders.length as number,
  };
}

// 👉 YOUR TURN: replace each 0 with what a healthy shop answers.
// Money is in dollars. Status codes are numbers such as 200.
export const expected: Record<string, number> = {
  previewShipping: 0, // 2 x $12.50 is $25.00. Is that under $50.00?
  previewTotal: 0, // subtotal plus shipping
  emptyAddressStatus: 0, // an empty address is invalid input
  placedStatus: 0, // a new order was created
  shownTotal: 0, // the order read back from the API
  historyCount: 0, // orders in the history after the checkout
  historyAfterCleanup: 0, // orders in the history after the reset
};
