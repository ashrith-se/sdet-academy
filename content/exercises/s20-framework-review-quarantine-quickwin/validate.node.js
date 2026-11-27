import { test } from 'node:test';
import assert from 'node:assert/strict';
import { entry } from './quarantine.js';

test('the entry has a real owner, a ticket and a reason', () => {
  assert.ok(['ana', 'bo', 'chen'].includes(entry.owner), 'owner is ' + JSON.stringify(entry.owner) + '. Choose one person from the team: ana, bo or chen. A test with no owner is never fixed.');
  assert.ok(/^QA-\d+$/.test(String(entry.ticket)), 'ticket is ' + JSON.stringify(entry.ticket) + '. Use the shape QA- and a number, for example QA-214.');
  const words = String(entry.reason).trim().split(/\s+/).filter(Boolean);
  assert.ok(words.length >= 3, 'Write a reason of at least three words. It tells the next person why the test is flaky.');
  assert.notEqual(String(entry.reason).trim(), entry.test, 'The reason must say WHY it is flaky. Do not copy the test name.');
});

test('the entry has an end date and does not hide the test', () => {
  assert.ok(Number.isInteger(entry.reviewInDays) && entry.reviewInDays >= 1 && entry.reviewInDays <= 14, 'reviewInDays must be a whole number from 1 to 14. A quarantine without a review date lasts forever.');
  assert.equal(entry.blocksMerge, false, 'A quarantined test must not block other people. Set blocksMerge to false.');
  assert.equal(entry.stillRuns, true, 'A quarantined test must still run, so you can see when it recovers. Set stillRuns to true.');
});
