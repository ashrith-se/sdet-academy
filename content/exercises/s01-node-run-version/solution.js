export function parseNodeVersion(text) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)/.exec(String(text).trim());
  if (!m) throw new Error('Not a Node version: ' + text);
  return { major: Number(m[1]), minor: Number(m[2]), patch: Number(m[3]) };
}

export function isAtLeast(version, required) {
  const a = parseNodeVersion(version);
  const b = parseNodeVersion(required);
  for (const key of ['major', 'minor', 'patch']) {
    if (a[key] !== b[key]) return a[key] > b[key];
  }
  return true;
}
