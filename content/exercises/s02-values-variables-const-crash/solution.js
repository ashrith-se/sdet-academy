export function countPassed(results) {
  let passed = 0;
  for (const r of results) {
    if (r === 'pass') {
      passed = passed + 1;
    }
  }
  return passed;
}
