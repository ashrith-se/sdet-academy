export function describeValue(input: unknown): string {
  if (typeof input === "string") return `text of length ${input.length}`;
  if (typeof input === "number") return `number ${input}`;
  return "something else";
}
