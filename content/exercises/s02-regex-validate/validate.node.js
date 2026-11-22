import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isOrderId, isHexColor } from './validators.js';

test('isOrderId accepts the exact shape', () => {
  assert.equal(isOrderId('ORD-12345'), true, '"ORD-12345" is a valid order id.');
  assert.equal(isOrderId('ORD-00000'), true, 'Leading zeros are digits too.');
});
test('isOrderId rejects anything else', () => {
  for (const bad of ['ORD-123', 'ORD-123456', 'xORD-12345', 'ORD-12345 ', 'ord-12345', 'ORD-1234a', '', 'ORD12345']) {
    assert.equal(isOrderId(bad), false, `"${bad}" must be rejected. Did you anchor the pattern with ^ and $ and require exactly 5 digits?`);
  }
  assert.equal(isOrderId(12345), false, 'A number is not text: false.');
  assert.equal(isOrderId(null), false, 'null is not text: false.');
});
test('isHexColor accepts 3 or 6 hex digits after #', () => {
  for (const ok of ['#fff', '#FFF', '#A1b2C3', '#000000']) {
    assert.equal(isHexColor(ok), true, `"${ok}" is a valid hex colour.`);
  }
});
test('isHexColor rejects the rest', () => {
  for (const bad of ['#ffff', '#ff', 'fff', '#ggg', '#1234567', '# fff', '']) {
    assert.equal(isHexColor(bad), false, `"${bad}" must be rejected: exactly 3 or exactly 6 hex digits, after a #.`);
  }
  assert.equal(isHexColor(undefined), false, 'undefined is not text: false.');
});
