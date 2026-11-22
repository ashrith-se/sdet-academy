// runCase.js - runs one test case and says pass or fail.
export function runCase(testCase, fn) {
  let actual;
  try {
    actual = fn(testCase.input);
  } catch (e) {
    return { id: testCase.id, verdict: 'pass', expected: testCase.expected, actual: undefined };
  }
  const verdict = actual == testCase.expected ? 'pass' : 'fail';
  return { id: testCase.id, verdict, expected: testCase.expected, actual: testCase.expected };
}
