import path from 'node:path';

export function firstOnPath(name, dirs, files) {
  for (const dir of dirs) {
    const full = path.posix.join(dir, name);
    if (files.includes(full)) return full;
  }
  return null;
}
