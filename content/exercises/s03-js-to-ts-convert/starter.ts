export function chunk(items, size) {
  const out = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

export function unique(items) {
  return [...new Set(items)];
}

export function groupBy(items, keyFn) {
  const out = {};
  for (const item of items) {
    const key = keyFn(item);
    if (out[key] === undefined) out[key] = [];
    out[key].push(item);
  }
  return out;
}

export function pick(obj, keys) {
  const out = {};
  for (const key of keys) out[key] = obj[key];
  return out;
}

// ---- type tests: keep these lines ----
export const c: number[][] = chunk([1, 2, 3], 2);
export const u: string[] = unique(["a", "a", "b"]);
export const g: Record<string, number[]> = groupBy([1, 2, 3], (n) => (n % 2 === 0 ? "even" : "odd"));
export const p: { a: number } = pick({ a: 1, b: "x" }, ["a"]);
export function neverRuns(): void {
  // @ts-expect-error "z" is not a key of the object
  pick({ a: 1 }, ["z"]);
  // @ts-expect-error unique returns strings here, not numbers
  const wrong: number[] = unique(["a"]);
  console.log(wrong);
}
