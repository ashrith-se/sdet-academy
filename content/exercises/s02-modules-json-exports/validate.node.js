import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as toolbox from './toolbox.js';

test('slugify and add are named exports that work', () => {
  assert.equal(typeof toolbox.slugify, 'function', 'slugify is not exported by name. Add `export` in front of `function slugify`.');
  assert.equal(typeof toolbox.add, 'function', 'add is not exported by name. Add `export` in front of `function add`.');
  assert.equal(toolbox.slugify(' Hello World '), 'hello-world', 'slugify should still work.');
  assert.equal(toolbox.add(2, 3), 5, 'add should still work.');
});
test('formatTitle is the default export', () => {
  assert.equal(typeof toolbox.default, 'function', 'formatTitle should be the DEFAULT export: `export default function formatTitle`.');
  assert.equal(toolbox.default('login'), 'Login', 'The default export should be formatTitle.');
  assert.equal(toolbox.formatTitle, undefined, 'A default export is not also a named export here: use `export default function formatTitle`, not `export function formatTitle`.');
});
test('INTERNAL_KEY stays private', () => {
  assert.equal(toolbox.INTERNAL_KEY, undefined, 'INTERNAL_KEY must stay private: do not export it.');
});
