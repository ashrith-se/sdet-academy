// usernameCases.js
// Rule: 3-15 characters, letters/digits/underscore only, must start with a letter.
// Return cases like { value: 'abc', valid: true }.
export function cases() {
  return [
    { value: 'alice_01', valid: true },
    // TODO: add boundary, invalid-character, invalid-start and wrong-type cases
  ];
}
