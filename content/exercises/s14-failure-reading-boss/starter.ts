// Failure A
//   Error: expect(locator).toHaveText(expected) failed
//   Locator:  getByRole('alert')
//   Expected: "Invalid email or password"
//   Received: "Something went wrong"
//
// Failure B
//   Error: expect(locator).toBeVisible() failed
//   Locator: getByRole('table', { name: 'Sales table' })
//   Expected: visible
//   Timeout: 5000ms
//   Error: element(s) not found
//
// Failure C
//   Error: locator.click: Error: strict mode violation: getByRole('button', { name: 'Save' }) resolved to 2 elements:
//       1) <button>Save</button>
//       2) <button>Save draft</button>
//
// Failure D
//   Test timeout of 4000ms exceeded.
//   Error: locator.click: Test timeout of 4000ms exceeded.
//   Call log:
//     - waiting for getByRole('button', { name: 'Send' })
//
// Choose from: 'wrong-value' | 'element-missing' | 'too-many-matches' | 'action-timeout'
export const diagnosis = {
  // 👉 YOUR TURN: one cause for each failure.
  A: '',
  B: '',
  C: '',
  D: '',
};
