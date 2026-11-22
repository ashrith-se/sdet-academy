// Mission: name the shape of a CSS selector.
export function kind(selector) {
  const s = selector.trim();
  // TODO: check the strongest signals first (comma, combinators), then the first character
  return 'unknown';
}
