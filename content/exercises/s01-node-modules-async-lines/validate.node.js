import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countLines } from './lines.js';

import fs from 'node:fs/promises';
import path from 'node:path';
const dir = import.meta.dirname;
async function withFile(content, fn) {
  const file = path.join(dir, 'sample-' + Math.random().toString(36).slice(2) + '.txt');
  await fs.writeFile(file, content);
  try {
    return await fn(file);
  } finally {
    await fs.rm(file, { force: true });
  }
}
test('counts lines with and without a final newline', async () => {
  assert.equal(await withFile('a\nb\n', countLines), 2, 'Two lines. The final newline does not create a third.');
  assert.equal(await withFile('a\nb', countLines), 2, 'Two lines even without the final newline.');
  assert.equal(await withFile('one line', countLines), 1, 'One line.');
});
test('empty file, blank line and Windows endings', async () => {
  assert.equal(await withFile('', countLines), 0, 'An empty file has no lines.');
  assert.equal(await withFile('\n', countLines), 1, 'A single newline is one empty line.');
  assert.equal(await withFile('a\r\nb\r\nc\r\n', countLines), 3, 'CRLF endings count once each.');
});
test('a missing file rejects instead of returning a number', async () => {
  await assert.rejects(() => countLines(path.join(dir, 'does-not-exist.txt')), (err) => err.code === 'ENOENT', 'Reading a missing file fails with code ENOENT (error no entry). Let it propagate.');
});
