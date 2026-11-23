// first-run-report.js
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

// 👉 YOUR TURN: the teammate guessed wrong. Choose the real cause and the safe next step.
export const cause = CAUSES.nodeTooOld;
export const nextStep = NEXT_STEPS.reinstallNode;
