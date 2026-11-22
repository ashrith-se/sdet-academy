import { test } from 'node:test';
import assert from 'node:assert/strict';
import { specificity } from './specificity.js';

const cases = [
  ['p', [0, 0, 1], 'A tag selector scores 1 in the last (tag) place.'],
  ['.a.b', [0, 2, 0], 'Each class scores 1 in the middle place.'],
  ['#login .btn', [1, 1, 0], 'One id and one class.'],
  ['a[href]:hover', [0, 2, 1], 'An attribute selector and a pseudo-class both count as classes.'],
  ['ul > li::before', [0, 0, 3], 'Tags ul and li, plus the ::before pseudo-element, are 3 tags; the > scores nothing.'],
  ['*', [0, 0, 0], 'The universal selector * scores nothing.'],
  ['form#checkout input[name="coupon"]', [1, 1, 2], 'form + input are 2 tags; #checkout is an id; [name="coupon"] is a class-level score.'],
  ['#a #b', [2, 0, 0], 'Two ids score 2 in the first place.'],
  ['div.card > p.note + a', [0, 2, 3], 'Three tags (div, p, a) and two classes.'],
];
for (const [sel, want, why] of cases) {
  test(`specificity of ${sel}`, () => {
    assert.deepEqual(specificity(sel), want, `specificity(${JSON.stringify(sel)}) should be [${want}]. ${why}`);
  });
}
