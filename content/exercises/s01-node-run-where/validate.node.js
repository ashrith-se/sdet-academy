import { test } from 'node:test';
import assert from 'node:assert/strict';
import { whereAmI } from './where.js';

test('real Node globals say node', () => {
  assert.equal(whereAmI(globalThis), 'node', 'This very test runs in Node: globalThis.process.versions.node exists.');
});
test('a browser-like object says browser', () => {
  assert.equal(whereAmI({ window: {}, document: { title: 'x' } }), 'browser', 'window and document exist in browsers.');
});
test('an empty object is unknown and nothing crashes', () => {
  assert.equal(whereAmI({}), 'unknown', 'No clues: unknown.');
  assert.equal(whereAmI({ process: {} }), 'unknown', 'process without versions.node is not Node.');
  assert.equal(whereAmI({ window: {} }), 'unknown', 'window without document is not enough.');
});
test('node wins when both sets exist (like a test runner with a fake DOM)', () => {
  assert.equal(whereAmI({ process: { versions: { node: '24.0.0' } }, window: {}, document: {} }), 'node', 'Check Node first.');
});
