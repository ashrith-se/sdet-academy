// Debug mission: fix both helpers.
export function titles(tests) {
  return tests.map((t) => {
    t.title.toUpperCase();
  });
}

export function slowTests(tests, limit) {
  return tests.find((t) => t.ms > limit);
}
