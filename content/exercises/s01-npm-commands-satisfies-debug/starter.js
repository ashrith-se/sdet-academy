function parse(text) {
  const [major, minor, patch] = text.split('.').map(Number);
  return { major, minor, patch };
}

function compare(a, b) {
  return a.major - b.major || a.minor - b.minor || a.patch - b.patch;
}

// Symptom: satisfies("2.0.0", "^1.4.0") returns true.
export function satisfies(version, range) {
  const v = parse(version);
  const base = parse(range.replace(/^[\^~>=]+/, ''));
  if (range.startsWith('^') || range.startsWith('~') || range.startsWith('>=')) return compare(v, base) >= 0;
  return compare(v, base) === 0;
}
