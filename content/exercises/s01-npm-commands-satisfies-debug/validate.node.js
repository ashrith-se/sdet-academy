import { test } from 'node:test';
import assert from 'node:assert/strict';
import { satisfies } from './semver.js';

test('exact versions only match themselves', () => {
  assert.equal(satisfies('1.2.3', '1.2.3'), true, 'Same version.');
  assert.equal(satisfies('1.2.4', '1.2.3'), false, 'Different patch.');
});
test('caret allows minor and patch updates but never a new major', () => {
  assert.equal(satisfies('1.9.9', '^1.4.0'), true, '1.9.9 is newer than 1.4.0 with the same major.');
  assert.equal(satisfies('2.0.0', '^1.4.0'), false, 'A new major version may contain breaking changes: ^ must refuse it.');
  assert.equal(satisfies('1.3.9', '^1.4.0'), false, 'Older than the base is also outside the range.');
});
test('caret on 0.x versions is stricter', () => {
  assert.equal(satisfies('0.2.9', '^0.2.3'), true, 'Same 0.2 line, newer patch.');
  assert.equal(satisfies('0.3.0', '^0.2.3'), false, 'For 0.x the MINOR plays the role of the major.');
  assert.equal(satisfies('0.0.4', '^0.0.3'), false, '^0.0.3 means exactly 0.0.3.');
  assert.equal(satisfies('0.0.3', '^0.0.3'), true, 'Exactly 0.0.3.');
});
test('tilde allows patch updates only', () => {
  assert.equal(satisfies('1.2.9', '~1.2.3'), true, 'Newer patch.');
  assert.equal(satisfies('1.3.0', '~1.2.3'), false, 'A new minor is outside ~.');
  assert.equal(satisfies('1.2.2', '~1.2.3'), false, 'Older than the base.');
});
test('>= has no upper limit', () => {
  assert.equal(satisfies('9.0.0', '>=1.2.3'), true, 'Any newer version.');
  assert.equal(satisfies('1.2.2', '>=1.2.3'), false, 'Older.');
});
