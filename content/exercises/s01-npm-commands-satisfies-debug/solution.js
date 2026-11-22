function parse(text) {
  const [major, minor, patch] = text.split('.').map(Number);
  return { major, minor, patch };
}

function compare(a, b) {
  return a.major - b.major || a.minor - b.minor || a.patch - b.patch;
}

export function satisfies(version, range) {
  const v = parse(version);
  const base = parse(range.replace(/^[\^~>=]+/, ''));
  const atLeast = compare(v, base) >= 0;
  if (range.startsWith('>=')) return atLeast;
  if (range.startsWith('~')) return atLeast && v.major === base.major && v.minor === base.minor;
  if (range.startsWith('^')) {
    if (base.major > 0) return atLeast && v.major === base.major;
    if (base.minor > 0) return atLeast && v.major === 0 && v.minor === base.minor;
    return compare(v, base) === 0;
  }
  return compare(v, base) === 0;
}
