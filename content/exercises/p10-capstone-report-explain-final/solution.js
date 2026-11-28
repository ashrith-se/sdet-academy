// FINAL ASSESSMENT. Work alone. There is no step-by-step help.
// Supplied facts about the capstone project. Read them. Do not change them.

// The files of the capstone suite.
export const files = [
  'tests/checkout.ui.spec.ts',
  'tests/checkout.api.spec.ts',
  'tests/products.mock.spec.ts',
  'helpers/api-setup.ts',
  'helpers/data.ts',
  'playwright.config.ts',
  'docs/strategy.md',
  'docs/report.md',
];

// Decisions the team made. Each one has a good side and a cost.
export const decisions = [
  { id: 'api-setup', text: 'Tests use the API to set up data, not the UI.' },
  { id: 'one-worker', text: 'The tests ran with one worker, one after the other.' },
  { id: 'mock-failures', text: 'Failure states are made with page.route mocks, not with a real server failure.' },
  { id: 'reset', text: 'Each test ends with a reset of the practice app.' },
  { id: 'few-e2e', text: 'Only two end-to-end tests were written. Most checks use the API.' },
];

// Facts about the run. Use them as evidence in the self-review.
export const runFacts = [
  'All data is made up. No real person or organization is in it.',
  'Every testable requirement (R1 to R8) has a test or is named in the gaps list.',
  'The run used the Chromium browser only.',
  'The run was made on one computer. No CI pipeline ran it.',
  'One test failed (r06). The cause is known (a double-submit defect) but it is not fixed. One test was flaky (r04) and its cause is not known yet.',
  'The report numbers were checked against the run data.',
  'Every test ends with a reset of the practice app.',
];

export const answer = {
  layers: [
    { name: 'tests', job: 'The tests hold the checks. Each file covers one part of checkout.', files: ['tests/checkout.ui.spec.ts', 'tests/checkout.api.spec.ts', 'tests/products.mock.spec.ts'] },
    { name: 'helpers', job: 'The helpers set up data through the API, so the tests stay short.', files: ['helpers/api-setup.ts', 'helpers/data.ts'] },
    { name: 'config', job: 'The config says which browsers, workers and retries the run uses.', files: ['playwright.config.ts'] },
    { name: 'docs', job: 'The docs say what we test, why, and what we found.', files: ['docs/strategy.md', 'docs/report.md'] },
  ],
  tradeOffs: [
    { decisionId: 'api-setup', option: 'We set up the data with the API.', cost: 'The set-up code does not test the pages that a user would click.', reason: 'The API is fast and stable, and the UI test can stay on the one thing it checks.' },
    { decisionId: 'one-worker', option: 'We ran the tests with one worker.', cost: 'The run takes longer than a parallel run.', reason: 'The practice app keeps its state in memory, so tests that share it must not overlap.' },
    { decisionId: 'mock-failures', option: 'We make failures with page.route mocks.', cost: 'A mock can differ from the real server, so it may hide a real problem.', reason: 'A real server failure is hard to repeat, and a mock gives the same failure every time.' },
  ],
  selfReview: [
    { item: 'Every testable requirement has a test or a named gap.', answer: 'yes', evidence: 'R1 to R6 have tests. R7 and R8 are named in the gaps list.' },
    { item: 'The data is made up and no real person is in it.', answer: 'yes', evidence: 'All names, addresses and prices are made up for the practice app.' },
    { item: 'The tests ran in three browsers.', answer: 'no', evidence: 'The run used the Chromium browser only.' },
    { item: 'The tests ran in a real CI pipeline.', answer: 'no', evidence: 'The run was made on one computer. No CI pipeline ran it.' },
    { item: 'Every failure in the run is fixed or explained.', answer: 'partly', evidence: 'The failure r06 has a known cause, but it is not fixed. The flaky test r04 has no known cause yet.' },
    { item: 'The report numbers equal the run data.', answer: 'yes', evidence: 'We checked each number against the run data.' },
    { item: 'Each test cleans up after itself.', answer: 'yes', evidence: 'Every test ends with a reset of the practice app.' },
  ],
  explanation: 'The suite has four layers. The tests hold the checks, and the helpers set up data through the API. The config chooses browsers, workers and retries, and the docs hold the strategy and the report. We chose the API for set-up because it is fast, and we accept that it does not test the pages. We also say plainly that the run used one browser and no CI pipeline.',
};
