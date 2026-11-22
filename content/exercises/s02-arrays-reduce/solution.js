export function totalMs(tests) {
  return tests.reduce((sum, t) => sum + t.ms, 0);
}

export function countByStatus(results) {
  return results.reduce((counts, r) => {
    counts[r.status] = (counts[r.status] ?? 0) + 1;
    return counts;
  }, {});
}
