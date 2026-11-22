function same(a, b) {
  if (a === b) return true;
  if (a !== null && b !== null && typeof a === 'object' && typeof b === 'object') return JSON.stringify(a) === JSON.stringify(b);
  return false;
}

export function verdictReport(cases, fn) {
  const failures = [];
  for (const c of cases) {
    let actual;
    try {
      actual = fn(c.input);
    } catch (e) {
      failures.push({ id: c.id, expected: c.expected, actual: `threw: ${e instanceof Error ? e.message : String(e)}` });
      continue;
    }
    if (!same(actual, c.expected)) failures.push({ id: c.id, expected: c.expected, actual });
  }
  const total = cases.length;
  const failed = failures.length;
  const passed = total - failed;
  return { total, passed, failed, summary: `${passed}/${total} passed`, failures };
}
