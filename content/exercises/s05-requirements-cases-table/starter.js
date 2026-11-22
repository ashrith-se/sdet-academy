// expected.js
// For each test data value, write the expected result from the requirement:
// a number (the shipping fee, 0 = free) or 'rejected'.
export const rows = [
  { total: 0, expected: null },
  { total: 0.01, expected: null },
  { total: 49.99, expected: null },
  { total: 50, expected: null },
  { total: 50.01, expected: null },
  { total: 120, expected: null },
];
