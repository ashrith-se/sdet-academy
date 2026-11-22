import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isPhone } from './phone.js';

test('accepts the right shape', () => {
  assert.equal(isPhone('555.123.4567'), true, '"555.123.4567" is a valid phone number.');
});
test('rejects wrong characters between the groups', () => {
  assert.equal(isPhone('555x123y4567'), false, 'An unescaped . matches ANY character. Escape it as \\. to mean a real dot.');
});
test('rejects extra text around a valid number', () => {
  assert.equal(isPhone('call 555.123.4567 now'), false, 'Without ^ and $ the pattern matches a fragment. Anchor both ends.');
  assert.equal(isPhone('555.123.45678'), false, 'Too many digits at the end.');
});
test('gives the same answer every time', () => {
  const answers = [isPhone('555.123.4567'), isPhone('555.123.4567'), isPhone('555.123.4567'), isPhone('555.123.4567')];
  assert.deepEqual(answers, [true, true, true, true], 'The answers alternated: a regex with the g flag remembers lastIndex between test() calls. Remove the g flag.');
});
