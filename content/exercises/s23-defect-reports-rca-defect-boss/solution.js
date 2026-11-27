// Supplied facts about a failed test run. Read them. Do not change them.
export const run = {
  testName: 'checkout: pays with a valid card and sees the order number',
  endpoint: 'POST /api/orders',
  expectedStatus: 201,
  actualStatus: 500,
  appVersion: '2.4.1',
  browser: 'chromium',
  browserVersion: '141.0',
  os: 'Windows 11',
  files: ['trace-checkout.zip', 'screenshot-checkout.png', 'run.log'],
  stepsPerformed: ['Log in as the practice user', 'Add one mug to the cart', 'Open the checkout page', 'Pay with the test card'],
  log: [
    { id: 'L1', text: 'POST /api/orders items=1 amount=25.00' },
    { id: 'L2', text: 'stock reserve sku=mug qty=1 ok' },
    { id: 'L3', text: 'payment stub returned ok' },
    { id: 'L4', text: 'database insert failed: column note must not be null' },
    { id: 'L5', text: 'POST /api/orders -> 500' },
    { id: 'L6', text: 'TEST FAILED expected status 201 but got 500' },
  ],
};

export const report = {
  title: 'Paying with a valid card fails with a server error',
  severity: 'critical',
  steps: ['Log in as the practice user', 'Add one mug to the cart', 'Open the checkout page', 'Pay with the test card'],
  expectedStatus: 201,
  actualStatus: 500,
  environment: { browser: 'chromium', browserVersion: '141.0', os: 'Windows 11', appVersion: '2.4.1' },
  evidence: ['trace-checkout.zip', 'run.log'],
  rca: {
    symptom: 'The order request returns status 500 and no order is created',
    symptomLogId: 'L5',
    cause: 'The database refused the new order because the note column is empty',
    causeLogId: 'L4',
  },
};
