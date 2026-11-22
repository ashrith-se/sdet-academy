export function first<T>(items: T[]): T | undefined {
  return items[0];
}
export function last<T>(items: T[]): T | undefined {
  return items[items.length - 1];
}
export function pair<A, B>(a: A, b: B): [A, B] {
  return [a, b];
}

// ---- type tests: keep these lines ----
export const n: number | undefined = first([1, 2, 3]);
export const s: string | undefined = last(["a", "b"]);
export const p: [string, number] = pair("x", 1);
// @ts-expect-error first(["a"]) is a string, not a number
export const wrong: number | undefined = first(["a"]);
