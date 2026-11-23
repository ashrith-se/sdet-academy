// ---- trace actions (excerpt) ----
//   #  Action
//   8. Navigate  /report.html
//   9. Click     getByRole('button', { name: 'Load report' })
//  10. Expect "toBeVisible"  getByRole('table', { name: 'Sales table' })   5.0s  FAILED
//
// ---- trace console ----
//   [browser] error  Failed to load resource: the server responded with a status of 500 (Internal Server Error)
//   [browser] error  Report request failed with status 500   report.js:8
//
// ---- trace requests ----
//   #  Method  Status  Name
//   1. GET     200     report.html
//   2. GET     200     style.css
//   3. GET     200     report.js
//   4. GET     500     report
//
// Choose cause from: 'server-error' | 'button-missing' | 'slow-response' | 'wrong-locator'
export const answers = {
  // 👉 YOUR TURN: read the excerpts above and fix these three answers.
  failedStep: 9, // the number of the action that failed
  reportStatus: 200, // the status of the request named "report"
  cause: 'button-missing',
};
