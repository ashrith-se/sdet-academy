// A real failure from a Playwright run on the practice app.
// The test typed a wrong password and checked the error message.
//
//   Error: expect(locator).toHaveText(expected) failed
//
//   Locator:  getByRole('alert')
//   Expected: "Invalid email or password"
//   Received: "Something went wrong"
//   Timeout:  5000ms
//
// Read the Expected and Received lines, then fill in the two answers.
export const answers = {
  expected: 'Invalid email or password',
  received: 'Something went wrong',
};
