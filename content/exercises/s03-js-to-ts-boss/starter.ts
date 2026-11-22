// Boss challenge: write retry, memoize, uniqueBy and tryParseJson.

// ---- type tests: keep these lines (never executed) ----
export function neverRuns(): void {
  const double = memoize((n: number) => n * 2);
  const d: number = double(4);
  console.log(d);
  // @ts-expect-error the memoized function still wants a number
  double("4");
  // @ts-expect-error fn must return a promise
  retry(() => 5, 2);
  const names: string[] = uniqueBy([{ n: "a" }, { n: "a" }], (x) => x.n).map((x) => x.n);
  console.log(names);
}
