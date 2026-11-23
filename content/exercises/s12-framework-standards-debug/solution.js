// Debug mission: build a file name from a test title.
export function specFileName(title) {
  const clean = title.trim().toLowerCase();
  const slug = clean.replaceAll(' ', '-');
  return `${slug}.spec.ts`;
}
