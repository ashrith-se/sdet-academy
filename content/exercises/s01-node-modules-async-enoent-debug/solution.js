import { readFileSync } from 'node:fs';
import path from 'node:path';

export function readTodo(baseDir) {
  const file = path.join(baseDir, 'notes', 'todo.txt');
  return readFileSync(file, 'utf8');
}
