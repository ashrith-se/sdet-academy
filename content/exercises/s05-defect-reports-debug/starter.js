// report.js - the report that bounced.
export const report = {
  title: 'Cart broken',
  environment: { app: 'shop' },
  stepsToReproduce: ['do stuff', 'see wrong count'],
  requests: [{ method: 'GET', path: '/api/cart' }],
  expected: { status: 200 },
  actual: { status: 200 },
  severity: 'bad',
  severityReason: 'it is bad',
  priority: 'asap',
};
