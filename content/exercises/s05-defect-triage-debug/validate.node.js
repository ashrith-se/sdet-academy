import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canMove } from './lifecycle.js';

const NEXT = {
  new: ['assigned', 'rejected', 'duplicate', 'deferred'], assigned: ['in-progress', 'deferred'], 'in-progress': ['fixed'], fixed: ['retest'],
  retest: ['closed', 'reopened'], reopened: ['assigned'], deferred: ['assigned'], closed: [], rejected: [], duplicate: [],
};
test('every allowed move is allowed', () => {
  for (const [from, list] of Object.entries(NEXT)) for (const to of list) {
    assert.equal(canMove(from, to), true, 'The move ' + from + ' -> ' + to + ' is in the lifecycle and must be allowed.');
  }
});
test('every other move between known statuses is refused', () => {
  for (const from of Object.keys(NEXT)) for (const to of Object.keys(NEXT)) {
    if (NEXT[from].includes(to)) continue;
    assert.equal(canMove(from, to), false, 'The move ' + from + ' -> ' + to + ' is NOT in the lifecycle and must be refused. (A fixed defect needs a retest before closing; a closed defect is final.)');
  }
});
test('unknown statuses give false instead of crashing', () => {
  assert.equal(canMove('banana', 'closed'), false, 'An unknown "from" status must return false.');
  assert.equal(canMove('new', 'banana'), false, 'An unknown "to" status must return false.');
});
