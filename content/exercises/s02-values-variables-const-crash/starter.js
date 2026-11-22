// Debug mission: press Run and read the error.
export function countPassed(results) {
  const passed = 0;
  for (const r of results) {
    if (r === 'pass') {
      passed = passed + 1;
    }
  }
  return passed;
}
