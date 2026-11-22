export function findListener(lines, port) {
  for (const line of lines) {
    const c = line.trim().split(/\s+/);
    if (c.length < 5 || c[0] !== 'TCP' || c[3] !== 'LISTENING') continue;
    const local = c[1];
    if (Number(local.slice(local.lastIndexOf(':') + 1)) === port) return Number(c[4]);
  }
  return null;
}
