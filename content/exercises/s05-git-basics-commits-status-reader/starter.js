// Mission: turn `git status --short` text into three lists.
export function readStatus(text) {
  const result = { staged: [], unstaged: [], untracked: [] };
  // TODO: for each line, look at line[0] (index) and line[1] (working tree) and fill the lists
  return result;
}
