import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './notes.js';

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
test('readTodo finds and reads notes/todo.txt', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'todo-'));
  try {
    fs.mkdirSync(path.join(dir, 'notes'));
    fs.writeFileSync(path.join(dir, 'notes', 'todo.txt'), 'buy milk');
    assert.equal(m.readTodo(dir), 'buy milk', 'readTodo should return the text inside notes/todo.txt. If you saw ENOENT, the path in the code does not match the real file name.');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
