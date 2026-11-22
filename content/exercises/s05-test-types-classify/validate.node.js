import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answers } from './kinds.js';

const rubric = {
  a1: ['positive', '5 is a typical valid quantity in the middle of the range.'],
  a2: ['negative', 'Text is the wrong TYPE of input: clearly invalid and far from any numeric edge.'],
  a3: ['boundary', '1 is the minimum: it sits exactly on the lower edge.'],
  a4: ['boundary', '100 is right next to the maximum (99): the first invalid value is a classic boundary test.'],
  a5: ['negative', '-50 is invalid and far from the edge (the edge-adjacent value would be 0).'],
  a6: ['positive', '20 is a typical valid value in the middle of the range.'],
};
for (const [id, [want, why]] of Object.entries(rubric)) {
  test('test idea ' + id + ' is ' + want, () => {
    assert.equal(answers[id], want, 'Idea ' + id + ' should be "' + want + '". ' + why);
  });
}
