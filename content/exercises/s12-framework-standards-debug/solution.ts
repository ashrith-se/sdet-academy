// Debug mission: build a file name from a test title.
export function specFileName(title: string): string {
  const clean = title.trim().toLowerCase();
  const slug = clean.replaceAll(' ', '-');
  return `${slug}.spec.ts`;
}
