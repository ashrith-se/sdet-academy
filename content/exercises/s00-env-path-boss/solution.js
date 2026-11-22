import path from 'node:path';

const EXTS = ['.com', '.exe', '.bat', '.cmd'];

export function whichCommand(name, pathValue, files, platform) {
  const win = platform === 'windows';
  const p = win ? path.win32 : path.posix;
  const hasSep = name.includes('/') || (win && name.includes('\\'));
  const find = (candidate) => files.find((f) => (win ? f.toLowerCase() === candidate.toLowerCase() : f === candidate));
  if (hasSep) return find(name) ?? null;
  const names = win ? (EXTS.some((e) => name.toLowerCase().endsWith(e)) ? [name] : EXTS.map((e) => name + e)) : [name];
  for (const dir of pathValue.split(win ? ';' : ':')) {
    if (dir === '') continue;
    for (const n of names) {
      const hit = find(p.join(dir, n));
      if (hit) return hit;
    }
  }
  return null;
}
