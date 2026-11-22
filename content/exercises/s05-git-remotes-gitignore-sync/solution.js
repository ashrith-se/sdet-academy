const isPrefix = (short, long) => short.length <= long.length && short.every((id, i) => long[i] === id);

export function syncState(local, remote) {
  if (local.length === remote.length && isPrefix(local, remote)) return { state: 'up-to-date', action: null };
  if (isPrefix(remote, local)) return { state: 'ahead', action: 'git push' };
  if (isPrefix(local, remote)) return { state: 'behind', action: 'git pull' };
  return { state: 'diverged', action: 'git pull' };
}
