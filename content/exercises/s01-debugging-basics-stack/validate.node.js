import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseStack, firstUserFrame } from './stack.js';

const STACK = [
  "TypeError: Cannot read properties of undefined (reading 'city')",
  '    at getCity (file:///work/app.mjs:2:23)',
  '    at main (/work/app.mjs:7:38)',
  '    at /work/app.mjs:10:1',
  '    at ModuleJob.run (node:internal/modules/esm/module_job:561:25)',
  '    at async node:internal/modules/esm/loader:647:26',
].join('\n');
test('the header gives type and message', () => {
  const r = parseStack(STACK);
  assert.equal(r.type, 'TypeError', 'The error name is before the first colon.');
  assert.equal(r.message, "Cannot read properties of undefined (reading 'city')", 'The message is everything after ": " on the first line.');
  assert.equal(r.code, null, 'No bracketed code in this header.');
});
test('frames carry function, file, line and column', () => {
  const f = parseStack(STACK).frames;
  assert.equal(f.length, 5, 'Five "at" lines, five frames.');
  assert.deepEqual(f[0], { fn: 'getCity', file: '/work/app.mjs', line: 2, column: 23, internal: false }, 'file:// is removed, line and column are numbers.');
  assert.deepEqual(f[2], { fn: null, file: '/work/app.mjs', line: 10, column: 1, internal: false }, 'A frame without a function name has fn null.');
  assert.deepEqual(f[3], { fn: 'ModuleJob.run', file: 'node:internal/modules/esm/module_job', line: 561, column: 25, internal: true }, 'node:internal files are internal frames.');
  assert.deepEqual(f[4], { fn: null, file: 'node:internal/modules/esm/loader', line: 647, column: 26, internal: true }, 'The word async is dropped.');
});
test('codes in brackets and Windows file URLs', () => {
  const r = parseStack("Error [ERR_MODULE_NOT_FOUND]: Cannot find module 'x'\n    at finalizeResolution (file:///C:/p/a.mjs:3:1)");
  assert.equal(r.type, 'Error', 'The name stays "Error".');
  assert.equal(r.code, 'ERR_MODULE_NOT_FOUND', 'The code is read from the brackets.');
  assert.equal(r.frames[0].file, 'C:/p/a.mjs', 'file:///C:/... loses the file:/// prefix.');
});
test('a header without a message, and no frames', () => {
  assert.deepEqual(parseStack('Error'), { type: 'Error', code: null, message: '', frames: [] }, 'Just a name.');
});
test('firstUserFrame skips internal and node_modules frames', () => {
  const frames = parseStack(STACK).frames;
  assert.deepEqual(firstUserFrame(frames), { file: '/work/app.mjs', line: 2, column: 23 }, 'The top user frame is where the error happened in YOUR code.');
  assert.deepEqual(firstUserFrame([{ fn: null, file: '/p/node_modules/lib/index.js', line: 1, column: 1, internal: false }, { fn: 'run', file: '/p/src/a.js', line: 9, column: 3, internal: false }]), { file: '/p/src/a.js', line: 9, column: 3 }, 'A frame inside node_modules is library code, not yours.');
  assert.equal(firstUserFrame(parseStack(STACK).frames.filter((x) => x.internal)), null, 'Only internal frames: nothing of yours.');
  assert.equal(firstUserFrame([]), null, 'No frames, no answer.');
});
