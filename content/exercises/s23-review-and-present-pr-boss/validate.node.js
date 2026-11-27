import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answer } from './review.js';

// The planted problems live in this hidden file. C5 is the good change.
const problems = ['C1', 'C2', 'C3', 'C4', 'C6'];
const mustBlock = ['C2', 'C3'];
const good = 'C5';
const ids = [...problems, good];
const kinds = ['blocking', 'suggestion', 'praise'];

function review() {
  assert.ok(answer && answer.review && Array.isArray(answer.review.comments), 'answer.review.comments must be a list.');
  return answer.review;
}

test('every comment points to a real change and uses a valid kind', () => {
  for (const c of review().comments) {
    assert.ok(ids.includes(c.changeId), 'changeId ' + JSON.stringify(c.changeId) + ' is not a change in the PR. Use C1 to C6.');
    assert.ok(kinds.includes(c.kind), c.changeId + ': kind ' + JSON.stringify(c.kind) + ' is not allowed. Use blocking, suggestion or praise.');
  }
});

test('each comment names a problem and a different suggestion', () => {
  for (const c of review().comments) {
    assert.ok(typeof c.problem === 'string' && c.problem.trim().split(/\s+/).length >= 4, c.changeId + ': write the problem in at least four words.');
    assert.ok(typeof c.suggestion === 'string' && c.suggestion.trim().split(/\s+/).length >= 3, c.changeId + ': write a suggestion of at least three words.');
    assert.notEqual(c.problem.trim().toLowerCase(), c.suggestion.trim().toLowerCase(), c.changeId + ': the suggestion must differ from the problem. The problem says what is wrong. The suggestion says what to do.');
  }
});

test('at least four of the five real problems are found', () => {
  const found = new Set(review().comments.filter((c) => problems.includes(c.changeId) && c.kind !== 'praise').map((c) => c.changeId));
  assert.ok(found.size >= 4, 'You found ' + found.size + ' of the 5 problems (' + JSON.stringify([...found]) + '). Read each change again. Look for a fixed pause, a typed password, a missing check, a copied selector and an unclear name.');
});

test('the secret and the missing check are blocking, and the good change is not blocking', () => {
  const list = review().comments;
  for (const id of mustBlock) {
    const c = list.find((x) => x.changeId === id);
    assert.ok(c, 'Add a comment for ' + id + '.');
    assert.equal(c.kind, 'blocking', id + ' must be "blocking". A typed password or a test that cannot fail must be fixed before the merge.');
  }
  const g = list.find((x) => x.changeId === good);
  if (g) assert.notEqual(g.kind, 'blocking', 'C5 is a good change. Do not block it. Praise it or leave it out.');
});

test('the decision and the must-fix list agree with the blocking comments', () => {
  const r = review();
  const blocking = r.comments.filter((c) => c.kind === 'blocking').map((c) => c.changeId).sort();
  assert.ok(['approve', 'request-changes', 'comment'].includes(r.decision), 'decision must be approve, request-changes or comment. You wrote ' + JSON.stringify(r.decision) + '.');
  assert.equal(r.decision, blocking.length > 0 ? 'request-changes' : 'approve', 'With ' + blocking.length + ' blocking comment(s) the decision must be ' + (blocking.length > 0 ? '"request-changes"' : '"approve"') + '. You wrote "' + r.decision + '".');
  assert.deepEqual([...(r.mustFix || [])].sort(), blocking, 'mustFix must list exactly your blocking change ids: ' + JSON.stringify(blocking) + '. You wrote ' + JSON.stringify(r.mustFix) + '.');
});

test('the trade-off names a benefit, a cost and when not to use it', () => {
  const t = answer.tradeoff || {};
  const keys = ['choice', 'benefit', 'cost', 'whenNotToUse'];
  for (const k of keys) assert.ok(typeof t[k] === 'string' && t[k].trim().split(/\s+/).length >= 4, 'tradeoff.' + k + ' needs at least four words.');
  const clean = keys.map((k) => t[k].trim().toLowerCase());
  assert.equal(new Set(clean).size, 4, 'The four texts must be different. A trade-off shows both the gain and the price.');
});
