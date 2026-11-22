export async function retry<T>(fn: () => Promise<T>, attempts: number): Promise<T> {
  if (attempts < 1) throw new Error("attempts must be >= 1");
  let last: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
    }
  }
  throw last;
}

export function memoize<A extends unknown[], R>(fn: (...args: A) => R): (...args: A) => R {
  const cache = new Map<string, { value: R }>();
  return (...args: A): R => {
    const key = JSON.stringify(args);
    const hit = cache.get(key);
    if (hit !== undefined) return hit.value;
    const value = fn(...args);
    cache.set(key, { value });
    return value;
  };
}

export function uniqueBy<T, K>(items: T[], key: (item: T) => K): T[] {
  const seen = new Set<K>();
  const out: T[] = [];
  for (const item of items) {
    const k = key(item);
    if (!seen.has(k)) {
      seen.add(k);
      out.push(item);
    }
  }
  return out;
}

export function tryParseJson(text: string): { ok: true; value: unknown } | { ok: false; error: string } {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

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
