import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allOff, flags, maybe } from './mapped.ts';
test('allOff sets every key to false', () => {
  assert.deepEqual(allOff({ a: 1, b: 'x' }), { a: false, b: false }, 'Every key of the input should map to false.');
  assert.deepEqual(allOff({}), {}, 'An empty object stays empty.');
});
test('the sample values are intact', () => {
  assert.deepEqual(flags, { dark: true, fontSize: false }, 'Do not change the sample flags.');
  assert.deepEqual(maybe, { dark: null, fontSize: 12 }, 'Do not change the nullable sample.');
});
