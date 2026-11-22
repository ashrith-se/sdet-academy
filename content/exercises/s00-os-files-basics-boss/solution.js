const ENTRY = /^(\S{10})\s+\d+\s+\S+\s+\S+\s+\d+\s+\S+\s+\d+\s+\S+\s+(.+)$/;

export function scanListing(lines) {
  const hidden = [];
  const executables = [];
  for (const line of lines) {
    const m = ENTRY.exec(line);
    if (!m) continue;
    const perms = m[1];
    const name = m[2];
    if (name === '.' || name === '..') continue;
    if (name.startsWith('.')) hidden.push(name);
    if (perms[0] === '-' && perms.slice(1).includes('x')) executables.push(name);
  }
  return { hidden: hidden.sort(), executables: executables.sort() };
}
