import path from 'node:path';

export function resolveFrom(cwd, rel, style = 'posix') {
  return path[style].resolve(cwd, rel);
}
