import path from 'node:path';

export function applyCd(cwd, arg) {
  return path.posix.resolve(cwd, arg);
}
