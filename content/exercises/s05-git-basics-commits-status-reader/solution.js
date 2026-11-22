export function readStatus(text) {
  const result = { staged: [], unstaged: [], untracked: [] };
  for (const line of text.split('\n')) {
    if (line.length < 4) continue;
    const x = line[0];
    const y = line[1];
    const path = line.slice(3);
    if (x === '?' && y === '?') {
      result.untracked.push(path);
      continue;
    }
    if (x !== ' ') result.staged.push(path);
    if (y !== ' ') result.unstaged.push(path);
  }
  for (const list of Object.values(result)) list.sort();
  return result;
}
