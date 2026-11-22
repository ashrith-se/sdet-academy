import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addTag, timeoutOf } from './traps.js';

test('addTag returns a copy with the new tag', () => {
  const t = { name: 'login', tags: ['smoke'] };
  assert.deepEqual(addTag(t, 'api'), { name: 'login', tags: ['smoke', 'api'] }, 'The result should have both tags.');
});
test('addTag leaves the original untouched', () => {
  const t = { name: 'login', tags: ['smoke'] };
  addTag(t, 'api');
  assert.deepEqual(t.tags, ['smoke'], 'The original changed! Spread copies only the top level, so copy.tags was the SAME array. Build a new tags array too.');
});
test('timeoutOf keeps 0', () => {
  assert.equal(timeoutOf({}), 5000, 'Missing timeout falls back to 5000.');
  assert.equal(timeoutOf({ timeout: 0 }), 0, '0 is a real value ("no timeout"). `||` replaces it; `??` keeps it.');
  assert.equal(timeoutOf({ timeout: 250 }), 250, 'A set value is kept.');
});
