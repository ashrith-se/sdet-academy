export const scores: Record<string, number> = { ada: 1, grace: 2 };

export function lookup(name: string): number {
  return scores[name] ?? 0;
}

export function isDone(status: "todo" | "done"): boolean {
  return status === "done";
}

export function add(a: number, b: number): number {
  return a + b;
}
export const sum = add(add(1, 2), 3);

export const total = Number("5") - 2;
