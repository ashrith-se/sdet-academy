import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Run, describeSecret, totalFrom } from './modifiers.ts';
test('a run keeps its id and has a renameable title', () => {
  const r = new Run(5, 'smoke');
  assert.equal(r.id, 5, 'id should be 5.');
  assert.equal(r.title, 'smoke', 'title should be "smoke".');
  r.rename('regression');
  assert.equal(r.title, 'regression', 'rename should change the title.');
  assert.equal(r.id, 5, 'The id must never change.');
});
test('the secret is only exposed through a method', () => {
  assert.equal(describeSecret(new Run(1, 'a')), 9, 'The secret "token-123" has 9 characters.');
});
test('the static total counts every Run', () => {
  const before = totalFrom(new Run(1, 'a'));
  new Run(2, 'b');
  assert.equal(totalFrom(new Run(3, 'c')), before + 2, 'Run.total should grow by one per constructed Run.');
});
