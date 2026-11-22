import path from 'node:path';

export function runCds(home, start, commands) {
  let cwd = start;
  let previous = start;
  const history = [];
  for (const arg of commands) {
    let next;
    if (arg === '' || arg === '~') next = home;
    else if (arg.startsWith('~/')) next = path.posix.join(home, arg.slice(2));
    else if (arg === '-') next = previous;
    else next = path.posix.resolve(cwd, arg);
    previous = cwd;
    cwd = next;
    history.push(cwd);
  }
  return { cwd, history };
}
