import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanNames } from './clean-names.js';

test('trims every name', () => {
  assert.deepEqual(cleanNames([' Ada ', 'Bo']), ['Ada', 'Bo'], 'Expected trimmed names. A crash "reading trim of undefined" means the loop ran one time too many (off-by-one): use i < names.length.');
});
test('an empty list gives an empty list', () => {
  assert.deepEqual(cleanNames([]), [], 'Nothing to clean: return [].');
});
