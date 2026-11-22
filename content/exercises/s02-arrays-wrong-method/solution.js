export function titles(tests) {
  return tests.map((t) => t.title.toUpperCase());
}

export function slowTests(tests, limit) {
  return tests.filter((t) => t.ms > limit);
}
