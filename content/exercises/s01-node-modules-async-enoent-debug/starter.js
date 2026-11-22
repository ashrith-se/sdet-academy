import { readFileSync } from 'node:fs';
import path from 'node:path';

export function readTodo(baseDir) {
  // 👉 YOUR TURN: one word in this path is wrong. The real file is notes/todo.txt
  const file = path.join(baseDir, 'notes', 'todo.text');
  return readFileSync(file, 'utf8');
}
