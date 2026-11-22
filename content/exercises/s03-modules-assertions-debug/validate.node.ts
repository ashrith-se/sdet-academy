import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseOrder, firstPositiveTotal, asNumber } from './lies.ts';
test('parseOrder accepts a real order', () => {
  assert.deepEqual(parseOrder('{"id":1,"total":9.5}'), { id: 1, total: 9.5 }, 'A valid order should come back as { id, total }.');
});
test('parseOrder rejects lies', () => {
  for (const bad of ['{"id":"1","total":9.5}', '{"id":1}', 'null', '[]', '{"total":3}']) {
    assert.throws(() => parseOrder(bad), Error, `${bad} is not a valid order: check that id and total are numbers.`);
  }
});
test('firstPositiveTotal finds or explains', () => {
  assert.equal(firstPositiveTotal([{ id: 1, total: 0 }, { id: 2, total: 5 }]), 5, 'The first order with total > 0 has total 5.');
  assert.throws(() => firstPositiveTotal([]), { message: 'no order with a positive total' }, 'With no match, throw Error("no order with a positive total").');
});
test('asNumber really converts', () => {
  assert.strictEqual(asNumber('42'), 42, '"42" should become the number 42.');
  assert.throws(() => asNumber('abc'), Error, '"abc" is not numeric: throw.');
  assert.throws(() => asNumber(''), Error, 'The empty string is not numeric either (Number("") is 0, careful!).');
});
