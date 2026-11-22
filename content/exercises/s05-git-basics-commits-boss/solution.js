export function commitPlan(changes, include, message) {
  if (!Array.isArray(include) || include.length === 0) throw new Error('Choose at least one file to commit');
  if (typeof message !== 'string' || message.trim() === '') throw new Error('A commit needs a message');
  const known = new Set(changes.map((c) => c.path));
  for (const p of include) {
    if (!known.has(p)) throw new Error(`${p} is not one of the changed files`);
  }
  const q = (p) => (/\s/.test(p) ? `"${p}"` : p);
  const msg = message.replaceAll('"', '\\"');
  return [...include.map((p) => `git add ${q(p)}`), `git commit -m "${msg}"`];
}
