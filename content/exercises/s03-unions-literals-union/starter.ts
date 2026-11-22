export type TestId = string | number;

export function formatId(id: TestId): string {
  // TODO: handle the string case and the number case separately
  return id.toUpperCase();
}
