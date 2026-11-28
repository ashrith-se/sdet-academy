import { test } from 'node:test';
import assert from 'node:assert/strict';
import { limits } from './known-limits.js';

// The facts live here too, so changing the starter cannot make a wrong answer pass.
const uncovered = ['error-message', 'order-history'];
const skippedIds = ['r11'];
const trueEnvironment = ['e1', 'e2', 'e4', 'e6'];
const sentence = (s) => typeof s === 'string' && s.trim().length >= 25 && /\s/.test(s.trim());

test('the gaps list matches the uncovered risks exactly', () => {
  assert.ok(limits && Array.isArray(limits.gaps), 'limits.gaps must be a list.');
  const listed = limits.gaps.map((g) => g.areaId).sort();
  assert.deepEqual(listed, uncovered, 'The gaps must name every risk area with no test and no other area. Areas with testsRun 0: ' + JSON.stringify(uncovered) + '. You listed ' + JSON.stringify(listed) + '.');
});

test('each gap says what is unknown and how to close it', () => {
  for (const g of limits.gaps) {
    assert.ok(sentence(g.what), 'Gap "' + g.areaId + '": "what" needs a full sentence (at least 25 characters) that says what we do not know.');
    assert.ok(sentence(g.nextStep), 'Gap "' + g.areaId + '": "nextStep" needs a full sentence (at least 25 characters) that says how to close the gap.');
    assert.notEqual(g.what.trim(), g.nextStep.trim(), 'Gap "' + g.areaId + '": "what" and "nextStep" must be different sentences.');
  }
});

test('the skipped tests are listed with a reason', () => {
  assert.ok(Array.isArray(limits.skipped), 'limits.skipped must be a list.');
  const listed = limits.skipped.map((s) => s.testId).sort();
  assert.deepEqual(listed, skippedIds, 'List every skipped test and no other test. Skipped: ' + JSON.stringify(skippedIds) + '. You listed ' + JSON.stringify(listed) + '.');
  for (const s of limits.skipped) assert.ok(sentence(s.reason), 'Test "' + s.testId + '": write the reason as a full sentence.');
});

test('only the true environment limits are listed', () => {
  assert.ok(Array.isArray(limits.environmentLimits), 'environmentLimits must be a list of ids.');
  assert.deepEqual([...limits.environmentLimits].sort(), trueEnvironment, 'Choose only the facts that are TRUE limits of this run. Some facts say something that did not happen (a CI server, three browsers). Expected ' + JSON.stringify(trueEnvironment) + ', you wrote ' + JSON.stringify([...limits.environmentLimits].sort()) + '.');
});
