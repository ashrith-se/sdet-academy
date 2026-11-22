export function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

export function unique<T>(items: T[]): T[] {
  return [...new Set(items)];
}

export function groupBy<T>(items: T[], keyFn: (item: T) => string): Record<string, T[]> {
  const out: Record<string, T[]> = {};
  for (const item of items) {
    const key = keyFn(item);
    const existing = out[key];
    if (existing === undefined) out[key] = [item];
    else existing.push(item);
  }
  return out;
}

export function pick<T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
  const out = {} as Pick<T, K>;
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
