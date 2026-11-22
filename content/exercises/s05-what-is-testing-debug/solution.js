function same(a, b) {
  if (a === b) return true;
  if (a !== null && b !== null && typeof a === 'object' && typeof b === 'object') return JSON.stringify(a) === JSON.stringify(b);
  return false;
}

export function runCase(testCase, fn) {
  let actual;
  try {
    actual = fn(testCase.input);
  } catch (e) {
    return { id: testCase.id, verdict: 'fail', expected: testCase.expected, actual: `threw: ${e instanceof Error ? e.message : String(e)}` };
  }
  return { id: testCase.id, verdict: same(actual, testCase.expected) ? 'pass' : 'fail', expected: testCase.expected, actual };
}
