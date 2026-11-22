export type TestId = string | number;

export function formatId(id: TestId): string {
  if (typeof id === "string") return id.toUpperCase();
  return String(id).padStart(4, "0");
}
