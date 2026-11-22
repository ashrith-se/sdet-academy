export function findRedundantE2E(tests) {
  return tests
    .filter((t) => t.level === 'e2e' && !t.journey && tests.some((o) => o !== t && o.level !== 'e2e' && o.rule === t.rule))
    .map((t) => t.id);
}
