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

// 👉 YOUR TURN. Fill in the three parts.
export const answer = {
  // Part 1: the layers. Put EVERY file into exactly one layer. Write what each layer is for, in one full sentence.
  layers: [
    { name: 'tests', job: '', files: [] },
    { name: 'helpers', job: '', files: [] },
    { name: 'config', job: '', files: [] },
    { name: 'docs', job: '', files: [] },
  ],

  // Part 2: trade-offs. Explain at least three decisions. Use ids from `decisions`, each one only once.
  // option = what we chose. cost = what it costs us. reason = why it is still the right choice.
  tradeOffs: [
    // { decisionId: 'api-setup', option: '...', cost: '...', reason: '...' },
  ],

  // Part 3: the self-review. Answer 'yes', 'partly' or 'no'. Base each answer on the runFacts. Add one sentence of evidence.
  selfReview: [
    { item: 'Every testable requirement has a test or a named gap.', answer: '', evidence: '' },
    { item: 'The data is made up and no real person is in it.', answer: '', evidence: '' },
    { item: 'The tests ran in three browsers.', answer: '', evidence: '' },
    { item: 'The tests ran in a real CI pipeline.', answer: '', evidence: '' },
    { item: 'Every failure in the run is fixed or explained.', answer: '', evidence: '' },
    { item: 'The report numbers equal the run data.', answer: '', evidence: '' },
    { item: 'Each test cleans up after itself.', answer: '', evidence: '' },
  ],

  // Explain the architecture to a new teammate in at least three sentences.
  explanation: '',
};
