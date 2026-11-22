export function repeat(n, callback) {
  for (let i = 0; i < n; i++) callback(i);
}

export function passedNames(results) {
  return results.filter((r) => r.status === 'pass').map((r) => r.name);
}

export function upperAll(words) {
  return words.map((w) => w.toUpperCase());
}
