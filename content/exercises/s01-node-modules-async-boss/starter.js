import { readFileSync } from 'node:fs';
import path from 'node:path';

// 👉 YOUR TURN: add the missing folder '2024' between 'reports' and 'summary.json'
const pieces = ['reports', 'summary.json'];

// Already written: joins the pieces into a path and reads the file.
export function readReport(baseDir) {
  return readFileSync(path.join(baseDir, ...pieces), 'utf8');
}
