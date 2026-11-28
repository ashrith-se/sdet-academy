import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answer } from './scale-signs.js';
// The truth lives in this hidden file.
const why = {
  F1: 'F1 is a problem: tests that share one account change each other\'s data when they run at the same time.',
  F2: 'F2 is a good sign: private data lets tests run in any order and in parallel.',
  F3: 'F3 is a good sign: a run that can be split over machines grows with the team.',
  F4: 'F4 is a problem: one huge file is hard to read, review and split over machines.',
  F5: 'F5 is a problem: tests that depend on order cannot run in parallel or alone.',
  F6: 'F6 is a good sign: a clear folder for each area keeps the framework easy to find your way in.',
  F7: 'F7 is a problem: copied steps break reusability. One change must be made in 40 places.',
};
const problems = ['F1', 'F4', 'F5', 'F7'];
test('problemIds is a list of known fact ids', () => {
  assert.ok(Array.isArray(answer.problemIds), 'answer.problemIds must be a list such as ["F1", "F2"].');
  for (const id of answer.problemIds)
    assert.ok(id in why, '"' + id + '" is not a fact id. Use F1 to F7.');
});
test('every real problem is named', () => {
  for (const id of problems) {
    assert.ok(answer.problemIds.includes(id), 'You missed a problem. ' + why[id]);
  }
});
test('no good sign is called a problem', () => {
  for (const id of answer.problemIds) {
    assert.ok(problems.includes(id), 'You listed ' + id + ' as a problem. ' + why[id]);
  }
  assert.equal(new Set(answer.problemIds).size, answer.problemIds.length, 'Name each fact only once.');
});
