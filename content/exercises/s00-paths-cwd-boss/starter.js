import path from 'node:path';

export function runCds(home, start, commands) {
  let cwd = start;
  let previous = start;
  const history = [];
  // TODO: loop over the commands and update cwd, previous and history
  return { cwd, history };
}
