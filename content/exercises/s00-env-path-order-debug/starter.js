import path from 'node:path';

// Symptom: the LAST match wins, and the caller's dirs array comes back reversed.
export function firstOnPath(name, dirs, files) {
  for (const dir of dirs.reverse()) {
    const full = path.posix.join(dir, name);
    if (files.includes(full)) return full;
  }
  return null;
}
