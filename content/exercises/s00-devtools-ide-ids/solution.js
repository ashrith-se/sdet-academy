export function extractIds(html) {
  const re = /\sid\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  return [...html.matchAll(re)].map((m) => m[1] ?? m[2]);
}
