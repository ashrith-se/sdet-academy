export function selectSuite(kind, tests, changedArea) {
  if (kind === 'smoke') {
    return tests.filter((t) => t.critical === true).map((t) => t.id);
  }
  if (kind === 'sanity') {
    return tests.filter((t) => t.area === changedArea).map((t) => t.id);
  }
  if (kind === 'regression') {
    return tests.map((t) => t.id);
  }
  throw new Error(`Unknown suite kind: ${kind}`);
}
