import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pretty, deepCopy, safeParse } from './json-basics.js';

test('pretty indents with two spaces', () => {
  assert.equal(pretty({ a: 1 }), '{\n  "a": 1\n}', 'Expected 2-space pretty JSON: JSON.stringify(data, null, 2).');
});
test('deepCopy makes an independent copy', () => {
  const original = { tags: ['a'] };
  const copy = deepCopy(original);
  copy.tags.push('b');
  assert.deepEqual(original.tags, ['a'], 'The original changed, so the nested array is shared. Round-trip through JSON for a deep copy.');
  assert.deepEqual(copy, { tags: ['a', 'b'] }, 'The copy should hold the new data.');
});
test('safeParse parses valid JSON', () => {
  assert.deepEqual(safeParse('{"ok":true}', null), { ok: true }, 'Valid JSON should be parsed into an object.');
  assert.equal(safeParse('0', 'x'), 0, 'The JSON text "0" is the valid value 0: return it, not the fallback.');
});
test('safeParse returns the fallback for invalid JSON', () => {
  assert.deepEqual(safeParse("{'a':1}", []), [], 'Single quotes are not valid JSON, so JSON.parse throws. Catch it and return the fallback.');
  assert.equal(safeParse('', 'fb'), 'fb', 'Empty text is invalid JSON: return the fallback.');
});
