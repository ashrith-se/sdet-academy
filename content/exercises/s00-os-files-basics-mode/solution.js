function triplet(s) {
  return { read: s[0] === 'r', write: s[1] === 'w', execute: s[2] === 'x' };
}

export function parseMode(text) {
  if (typeof text !== 'string' || text.length !== 9) throw new Error('A mode has exactly 9 characters, got: ' + text);
  return { owner: triplet(text.slice(0, 3)), group: triplet(text.slice(3, 6)), others: triplet(text.slice(6, 9)) };
}
