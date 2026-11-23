// project-map.ts
// A = settings for all tests (browsers, base address, timeouts)
// B = the folder where test files live
// C = the list of packages and scripts for the project
// D = the HTML report made after a run
// E = screenshots and traces from the last run

export const whatIsIt = {
  'playwright.config.ts': 'A',
  'package.json': 'C',
  'tests/': 'B',
  'playwright-report/': 'TODO', // 👉 YOUR TURN
  'test-results/': 'TODO', // 👉 YOUR TURN
};

// Which ONE command downloads files, so it needs approval first?
//   'npx playwright --version'
//   'npx playwright test'
//   'npx playwright install'
export const needsApproval = 'TODO'; // 👉 YOUR TURN
