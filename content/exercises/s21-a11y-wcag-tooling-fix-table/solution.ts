// Each rule id maps to the attribute a developer adds to fix it.
// 👉 YOUR TURN: the fix for 'image-alt' is empty. Give the image a short, useful alt text.
export const FIXES: Record<string, string> = {
  'image-alt': 'alt="organization logo"',
  label: 'aria-label="Email address"',
  'button-name': 'aria-label="Search"',
};

// Done for you: adds the fix to the first tag of the HTML.
// Example: applyFix('<img src="a.svg">', 'image-alt') gives '<img alt="organization logo" src="a.svg">'.
export function applyFix(html: string, ruleId: string): string {
  const fix = FIXES[ruleId] ?? '';
  return html.replace(/^<(\w+)/, `<$1 ${fix}`);
}
