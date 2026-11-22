import path from 'node:path';

export function describeFile(p) {
  const { dir, base, name, ext } = path.posix.parse(p);
  return { dir, base, name, ext };
}

export function addSuffix(p, suffix) {
  const { dir, name, ext } = path.posix.parse(p);
  return path.posix.format({ dir, name: name + suffix, ext });
}
