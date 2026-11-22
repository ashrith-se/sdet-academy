import { readFileSync } from 'node:fs';
import path from 'node:path';

const pieces = ['reports', '2024', 'summary.json'];

export function readReport(baseDir) {
  return readFileSync(path.join(baseDir, ...pieces), 'utf8');
}
