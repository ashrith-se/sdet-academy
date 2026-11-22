export const report = {
  title: 'Cart count is one too high after adding a single item',
  environment: { app: 'Practice shop, local build', interface: 'REST API with a logged-in user' },
  stepsToReproduce: [
    'Log in with POST /api/login as user@example.test / Password123! and keep the token.',
    'Add one unit of product 1 with POST /api/cart { "productId": 1, "qty": 1 }.',
    'Read GET /api/cart with the token and compare "count" with the one item you added.',
  ],
  requests: [
    { method: 'POST', path: '/api/login', body: { email: 'user@example.test', password: 'Password123!' } },
    { method: 'POST', path: '/api/cart', body: { productId: 1, qty: 1 } },
    { method: 'GET', path: '/api/cart' },
  ],
  expected: { status: 200, count: 1 },
  actual: { status: 200, count: 2 },
  severity: 'major',
  severityReason: 'The cart badge shows a wrong number of items for every shopper, which erodes trust at checkout.',
  priority: 'high',
};
