import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './predict.js';

test('a: "5" + 3', () => {
  assert.strictEqual(answers.a, '5' + 3, 'With + and one string, JavaScript glues text together. The result is a STRING, so write it in quotes.');
});
test('b: "5" - 3', () => {
  assert.strictEqual(answers.b, '5' - 3, 'Minus only works on numbers, so "5" becomes 5 first. The result is a number.');
});
test('c: true + 1', () => {
  assert.strictEqual(answers.c, true + 1, 'In arithmetic true counts as 1 and false as 0.');
});
test('d: Number("12px")', () => {
  assert.ok(Number.isNaN(answers.d), 'The conversion fails and gives NaN (Not a Number). Write NaN without quotes.');
});
test('e: "10" < "9"', () => {
  assert.strictEqual(answers.e, '10' < '9', 'Two strings are compared character by character, like a dictionary. Which comes first, "1" or "9"?');
});
