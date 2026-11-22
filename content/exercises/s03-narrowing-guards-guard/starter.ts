export interface User {
  id: number;
  email: string;
}

// TODO: turn this into a type predicate and check both fields properly
export function isUser(x: unknown): boolean {
  return typeof x === "object" && x !== null;
}

export function greeting(raw: unknown): string {
  if (isUser(raw)) return `Hello, ${raw.email}`;
  return "Hello, stranger";
}
