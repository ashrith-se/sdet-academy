export const scores = { ada: 1, grace: 2 };

export function lookup(name: string): number {
  return scores[name];
}

export function isDone(status: "todo" | "done"): boolean {
  return status === "finished";
}

export function add(a: number, b: number): number {
  return a + b;
}
export const sum = add(1, 2, 3);

export const total = "5" - 2;
