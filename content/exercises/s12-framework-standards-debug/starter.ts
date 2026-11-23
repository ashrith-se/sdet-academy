// Debug mission: build a file name from a test title.
export function specFileName(title: string): string {
  const clean = title.trim().toLowerCase();
  // 👉 YOUR TURN: this works for two words. What happens with more?
  const slug = clean.replace(' ', '-');
  return `${slug}.spec.ts`;
}
