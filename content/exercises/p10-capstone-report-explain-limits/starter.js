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

// 👉 YOUR TURN: write the limitations section of the report.
export const limits = {
  // One entry for each risk area that no test covered: { areaId, what, nextStep }.
  // "what" says what is not known. "nextStep" says how to close the gap. Write full sentences.
  gaps: [],
  // One entry for each skipped test: { testId, reason }.
  skipped: [],
  // The ids of the environment facts that are true limits of this run. Example shape: ['e1'].
  environmentLimits: [],
};
