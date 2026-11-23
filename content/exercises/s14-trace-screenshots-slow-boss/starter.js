// ---- trace console ----
//   No console entries
//
// ---- trace requests ----
//   #  Method  Status  Name
//   1. GET     200     report.html
//   2. GET     200     style.css
//   3. GET     200     report.js
//   4. GET     ERR     report        (no status, no duration: it never finished)
//
// ---- page snapshot at the end ----
//   - button "Load report"
//   - progressbar "Loading": Loading...
//   - alert
//
// ---- the failed check ----
//   expect(getByRole('table', { name: 'Sales table' })).toBeVisible()  Timeout: 5000ms
//
// cause:    'server-error' | 'button-missing' | 'slow-response' | 'wrong-locator'
// nextStep: 'raise-timeout-to-60000' | 'measure-response-time' | 'change-locator' | 'delete-test'
export const answer = {
  // 👉 YOUR TURN: choose one cause and one next step.
  cause: '',
  nextStep: '',
};
