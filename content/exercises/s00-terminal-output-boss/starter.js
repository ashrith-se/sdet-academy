// Transcript 1:   node --version
//                  v24.22.1
//                  exit code: 0
//
// Transcript 2:   node missing.js
//                  Error: Cannot find module 'missing.js'
//                  exit code: 1
//
// Transcript 3:   npm test
//                  (warning on stderr) npm warn config ... is deprecated
//                  12 tests passed
//                  exit code: 0
export const verdicts = {
  // 👉 YOUR TURN: 'passed' or 'failed' for each transcript
  first: 'failed',
  second: 'passed',
  third: 'failed',
};
