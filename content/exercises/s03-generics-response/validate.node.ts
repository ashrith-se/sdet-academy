import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ok, mapData, longer, names, count, word } from './response.ts';
test('ok wraps data with status 200', () => {
  assert.deepEqual(ok('x'), { status: 200, data: 'x' }, 'ok("x") should be { status: 200, data: "x" }.');
});
test('mapData transforms data and keeps the status', () => {
  assert.deepEqual(mapData({ status: 201, data: 4 }, (n) => n * 2), { status: 201, data: 8 }, 'Status stays 201, data is doubled.');
  assert.deepEqual(count, { status: 200, data: 2 }, 'count should be the length of names.');
  assert.deepEqual(names.data, ['ada', 'grace'], 'names is unchanged.');
});
test('longer returns the longer value, a on a tie', () => {
  assert.equal(longer('hi', 'hello'), 'hello', '"hello" is longer.');
  assert.equal(word, 'hello', 'word should be "hello".');
  assert.deepEqual(longer([1, 2, 3], [1]), [1, 2, 3], 'The longer array wins.');
  const a = [1], b = [2];
  assert.equal(longer(a, b), a, 'On a tie return the first argument.');
});
