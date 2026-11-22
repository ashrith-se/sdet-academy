export const report = {
  title: 'Product search ignores the search term and returns all 24 products',
  environment: { app: 'Practice shop, local build', interface: 'REST API: GET /api/products' },
  stepsToReproduce: [
    'Send GET /api/products?q=mug to the shop (no login is needed).',
    'Read the "total" field of the JSON answer.',
    'Compare it with the number of products whose name contains "mug" (only "Assertion Mug").',
  ],
  requests: [{ method: 'GET', path: '/api/products?q=mug' }],
  expected: { status: 200, total: 1 },
  actual: { status: 200, total: 24 },
  severity: 'major',
  severityReason: 'Customers cannot narrow down products at all; the whole catalogue comes back for any term.',
  priority: 'high',
};
