// areas look like { id: 'checkout', results: ['passed', 'skipped'] }
export function coveragePercent(areas) {
  const all = areas.flatMap((a) => a.results);
  const covered = all.filter((r) => r === 'passed');
  return all.length === 0 ? 0 : Math.round((covered.length / all.length) * 100);
}

export function knownGaps(areas) {
  return areas.filter((a) => !a.results.includes('passed')).map((a) => a.id);
}
