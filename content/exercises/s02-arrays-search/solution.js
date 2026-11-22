export function findByName(results, name) {
  return results.find((r) => r.name === name);
}

export function hasFailure(results) {
  return results.some((r) => r.status === 'fail');
}

export function allPassed(results) {
  return results.length > 0 && results.every((r) => r.status === 'pass');
}
