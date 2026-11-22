export interface User {
  id: number;
  email: string;
}

export function isUser(x: unknown): x is User {
  return (
    typeof x === "object" &&
    x !== null &&
    "id" in x &&
    typeof x.id === "number" &&
    "email" in x &&
    typeof x.email === "string"
  );
}

export function greeting(raw: unknown): string {
  if (isUser(raw)) return `Hello, ${raw.email}`;
  return "Hello, stranger";
}
