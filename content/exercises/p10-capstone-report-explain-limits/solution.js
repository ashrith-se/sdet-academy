// Supplied facts about the capstone run. Read them. Do not change them.
// Every risk area, and how many tests of the run covered it.
export const riskAreas = [
  { id: 'shipping-total', score: 20, testsRun: 4 },
  { id: 'double-submit', score: 15, testsRun: 2 },
  { id: 'confirmation-total', score: 12, testsRun: 1 },
  { id: 'address-validation', score: 12, testsRun: 3 },
  { id: 'place-order', score: 10, testsRun: 1 },
  { id: 'error-message', score: 9, testsRun: 0 },
  { id: 'order-history', score: 6, testsRun: 0 },
];

// Tests that were planned but did not run.
export const skippedTests = [{ id: 'r11', area: 'address-validation', why: 'the maximum length of the street was not agreed' }];

// Facts about the environment. Some are true limits of THIS run. Some are not true at all.
export const environmentFacts = [
  { id: 'e1', text: 'The run used only the Chromium browser.' },
  { id: 'e2', text: 'The run used one worker, so the tests ran one after the other.' },
  { id: 'e3', text: 'The run happened on a CI server with 4 workers.' },
  { id: 'e4', text: 'The app was a local practice app, so real payment and real network speed were not tested.' },
  { id: 'e5', text: 'The tests ran in three browsers.' },
  { id: 'e6', text: 'No test checked the page for screen reader access.' },
];

export const limits = {
  gaps: [
    { areaId: 'error-message', what: 'We do not know if the page shows a clear error and a Retry button when the server fails.', nextStep: 'Add a mocked 500 test with page.route in the next run.' },
    { areaId: 'order-history', what: 'We do not know if every new order appears in the order history.', nextStep: 'Add one API test that places an order and reads the history.' },
  ],
  skipped: [{ testId: 'r11', reason: 'The maximum street length was not agreed, so the expected result is unknown.' }],
  environmentLimits: ['e1', 'e2', 'e4', 'e6'],
};
