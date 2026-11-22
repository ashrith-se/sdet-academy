export function parseConflicts(text) {
  const blocks = [];
  let section = 'outside';
  let current = null;
  for (const line of text.split('\n')) {
    if (line.startsWith('<<<<<<< ')) {
      section = 'ours';
      current = { oursLabel: line.slice(8), ours: [], theirsLabel: '', theirs: [] };
    } else if (line === '=======' && section === 'ours') {
      section = 'theirs';
    } else if (line.startsWith('>>>>>>> ') && section === 'theirs') {
      current.theirsLabel = line.slice(8);
      blocks.push({ oursLabel: current.oursLabel, ours: current.ours.join('\n'), theirsLabel: current.theirsLabel, theirs: current.theirs.join('\n') });
      section = 'outside';
      current = null;
    } else if (section === 'ours') {
      current.ours.push(line);
    } else if (section === 'theirs') {
      current.theirs.push(line);
    }
  }
  return blocks;
}
