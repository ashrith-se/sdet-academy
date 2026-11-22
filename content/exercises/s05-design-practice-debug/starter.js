// redundant.js
export function findRedundantE2E(tests) {
  return tests
    .filter((t) => tests.some((o) => o.rule === t.rule))
    .map((t) => t.id);
}
