import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarise, area } from './variants.ts';
test('summarise handles the ok result', () => {
  assert.equal(summarise({ status: 'ok', data: ['a', 'b'] }), '2 items', 'Two items: "2 items".');
});
test('summarise handles the error result', () => {
  assert.equal(summarise({ status: 'error', message: 'timeout' }), 'failed: timeout', 'Expected "failed: timeout".');
});
test('area handles circles and squares', () => {
  assert.equal(area({ kind: 'square', side: 3 }), 9, 'A square with side 3 has area 9.');
  assert.ok(Math.abs(area({ kind: 'circle', r: 1 }) - Math.PI) < 1e-9, 'A circle with radius 1 has area PI.');
});
