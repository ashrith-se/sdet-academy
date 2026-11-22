export function cases() {
  return [
    { value: 'ab', valid: false }, // length min-1
    { value: 'abc', valid: true }, // length min
    { value: 'a'.repeat(15), valid: true }, // length max
    { value: 'a'.repeat(16), valid: false }, // length max+1
    { value: '1abc', valid: false }, // starts with a digit
    { value: '_abc', valid: false }, // starts with underscore
    { value: 'ab-cd', valid: false }, // forbidden character
    { value: 'a_b', valid: true }, // underscore is allowed inside
    { value: 'ab1', valid: true }, // digits allowed after the first letter
    { value: ' abc ', valid: false }, // spaces are not trimmed away
    { value: 12345, valid: false }, // not a string
    { value: '', valid: false }, // empty
  ];
}
