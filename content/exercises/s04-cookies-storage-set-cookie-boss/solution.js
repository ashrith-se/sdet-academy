export function parseSetCookie(line) {
  const pieces = line.split(';').map((p) => p.trim()).filter(Boolean);
  const first = pieces.shift();
  const i = first.indexOf('=');
  const name = first.slice(0, i);
  const value = decodeURIComponent(first.slice(i + 1));
  const attrs = {};
  for (const piece of pieces) {
    const j = piece.indexOf('=');
    if (j === -1) {
      attrs[piece.toLowerCase()] = true;
    } else {
      const key = piece.slice(0, j).trim().toLowerCase();
      const val = piece.slice(j + 1).trim();
      attrs[key] = key === 'max-age' ? Number(val) : val;
    }
  }
  return { name, value, attrs };
}
