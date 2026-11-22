import { test } from 'node:test';
import assert from 'node:assert/strict';
import { uncoveredPairs } from './uncovered.js';

const P3 = { browser: ['a', 'b'], os: ['x', 'y'], lang: ['p', 'q'] };

test('three parameters, one test: 9 pairs are still uncovered', () => {
  const got = uncoveredPairs(P3, [{ browser: 'a', os: 'x', lang: 'p' }]);
  assert.equal(got.length, 9, 'There are 12 pairs and the single test covers 3, so 9 remain. Your checker found ' + got.length + '.');
  assert.ok(got.includes('browser=b & os=y'), 'The pair "browser=b & os=y" is uncovered but missing from your list.');
});
test('two parameters work', () => {
  const got = uncoveredPairs({ a: ['1', '2'], b: ['x', 'y'] }, [{ a: '1', b: 'x' }, { a: '2', b: 'y' }]);
  assert.deepEqual([...got].sort(), ['a=1 & b=y', 'a=2 & b=x']);
});
test('four parameters: all 6 parameter pairs are checked', () => {
  const P4 = { a: ['1', '2'], b: ['1', '2'], c: ['1', '2'], d: ['1', '2'] };
  assert.equal(uncoveredPairs(P4, []).length, 24, '4 parameters have 6 parameter pairs x 4 value pairs = 24 pairs when nothing is covered.');
});
test('a fully covered set returns an empty list, and no tests returns everything', () => {
  const all = [];
  for (const browser of ['a', 'b']) for (const os of ['x', 'y']) for (const lang of ['p', 'q']) all.push({ browser, os, lang });
  assert.deepEqual(uncoveredPairs(P3, all), [], 'Every combination is tested, so nothing is uncovered.');
  assert.equal(uncoveredPairs(P3, []).length, 12, 'With no tests all 12 pairs are uncovered.');
});
