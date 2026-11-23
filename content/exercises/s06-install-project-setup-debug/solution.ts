// first-run-report.ts
const CAUSES = {
  nodeTooOld: 'Node.js is too old',
  testWrong: 'The test code has a typo',
  browserMissing: 'The browser for this Playwright version is not downloaded on this machine',
};

const NEXT_STEPS = {
  reinstallNode: 'Install a newer Node.js',
  askThenInstall: 'Ask for approval, then run: npx playwright install chromium',
  editTest: 'Edit the test file and run it again',
};

export const cause = CAUSES.browserMissing;
export const nextStep = NEXT_STEPS.askThenInstall;
