import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rca } from './rca.js';

// The log facts live here too. L6 is where the test saw the problem. L4 is where it started.
const logIds = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'];

test('the symptom points to the line where the test saw the wrong total', () => {
  assert.equal(rca.symptomLogId, 'L6', 'The symptom is what the test saw: line L6 says the test failed. You wrote ' + JSON.stringify(rca.symptomLogId) + '.');
});

test('the cause is a different text and points to the line where the problem started', () => {
  assert.ok(typeof rca.cause === 'string' && rca.cause.trim().length >= 10, 'Write a cause of at least ten characters.');
  assert.notEqual(rca.cause.trim().toLowerCase(), rca.symptom.trim().toLowerCase(), 'The cause repeats the symptom. A cause says WHY. Ask: what happened first?');
  assert.ok(logIds.includes(rca.causeLogId), 'causeLogId must be a log line id such as L4. You wrote ' + JSON.stringify(rca.causeLogId) + '.');
  assert.notEqual(rca.causeLogId, rca.symptomLogId, 'The cause line must be different from the symptom line. The symptom is the LAST thing you see. The cause came earlier.');
  assert.equal(rca.causeLogId, 'L4', 'Line ' + rca.causeLogId + ' is not where it started. Read the log: at L2 the code SAVE10 is applied, and at L4 it is applied AGAIN. That second apply is the cause.');
});

test('the why list has three different answers, each deeper than the last', () => {
  assert.ok(Array.isArray(rca.whys) && rca.whys.length >= 3, 'whys needs at least three answers.');
  const clean = rca.whys.map((w) => String(w).trim().toLowerCase());
  assert.equal(new Set(clean).size, clean.length, 'Each why must be different. Repeating the same answer does not go deeper.');
  for (const w of clean) assert.ok(w.split(/\s+/).length >= 4, 'Each why needs at least four words, so it is a real answer.');
  assert.notEqual(clean[0], String(rca.symptom).trim().toLowerCase(), 'The first why must answer the symptom, not repeat it.');
});
