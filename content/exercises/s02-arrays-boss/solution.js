export function summarizeRun(tests) {
  const count = (s) => tests.filter((t) => t.status === s).length;
  const totalMs = tests.reduce((sum, t) => sum + t.ms, 0);
  const slowest = tests.reduce((best, t) => (best === null || t.ms > best.ms ? t : best), null);
  return {
    total: tests.length,
    passed: count('pass'),
    failed: count('fail'),
    skipped: count('skip'),
    avgMs: tests.length === 0 ? 0 : Math.round(totalMs / tests.length),
    slowest: slowest === null ? null : slowest.name,
    failedNames: tests.filter((t) => t.status === 'fail').map((t) => t.name).sort(),
  };
}
