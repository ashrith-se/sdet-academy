import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tickets, assigneeOf, bySeverity, titles, escalate } from './triage.ts';
test('the ticket data matches the story', () => {
  assert.deepEqual(tickets, [
    { id: 1, title: 'Login fails', severity: 'high', assignee: 'ada' },
    { id: 2, title: 'Typo on cart', severity: 'low' },
    { id: 3, title: 'Slow search', severity: 'medium' },
  ], 'Ids are numbers and the second ticket is "low".');
});
test('assigneeOf handles a missing assignee', () => {
  assert.equal(assigneeOf(tickets[0]), 'ADA', 'ada becomes "ADA".');
  assert.equal(assigneeOf(tickets[1]), 'UNASSIGNED', 'No assignee: "UNASSIGNED".');
});
test('bySeverity filters', () => {
  assert.deepEqual(bySeverity(tickets, 'medium').map((t) => t.id), [3], 'Only ticket 3 is medium.');
});
test('titles joins with a comma and space', () => {
  assert.equal(titles(tickets), 'Login fails, Typo on cart, Slow search', 'Titles joined with ", ".');
});
test('escalate returns a changed copy', () => {
  const t = escalate(tickets[1], 'high');
  assert.equal(t.severity, 'high', 'The copy has the new severity.');
  assert.equal(tickets[1].severity, 'low', 'The original is unchanged.');
});
