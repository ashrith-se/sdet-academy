import { test } from 'node:test';
import assert from 'node:assert/strict';
import { report } from './defect.js';

// The facts of the run live here too, so changing the starter data cannot make a wrong report pass.
const run = {
  expectedStatus: 201,
  actualStatus: 500,
  appVersion: '2.4.1',
  browser: 'chromium',
  browserVersion: '141.0',
  os: 'Windows 11',
  files: ['trace-checkout.zip', 'screenshot-checkout.png', 'run.log'],
  logIds: ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'],
};

test('title and severity are filled in and fit the harm', () => {
  const t = String(report.title || '').trim();
  assert.ok(t.length >= 20 && t.length <= 100, 'The title has ' + t.length + ' characters. Write 20 to 100 characters that say what is broken.');
  assert.ok(['critical', 'major', 'minor', 'trivial'].includes(report.severity), 'severity must be one of critical, major, minor, trivial. You wrote ' + JSON.stringify(report.severity) + '.');
  assert.ok(['critical', 'major'].includes(report.severity), 'A customer cannot pay. That is "critical" or "major", not "' + report.severity + '".');
});

test('there are at least three different steps', () => {
  assert.ok(Array.isArray(report.steps) && report.steps.length >= 3, 'A developer must be able to repeat the bug. Write at least three steps.');
  const clean = report.steps.map((s) => String(s).trim().toLowerCase());
  assert.ok(clean.every((s) => s.length >= 5), 'Each step needs a short sentence.');
  assert.equal(new Set(clean).size, clean.length, 'Each step must be different.');
});

test('expected and actual match the run and are different', () => {
  assert.equal(report.expectedStatus, run.expectedStatus, 'expectedStatus must be the number the test wanted: ' + run.expectedStatus + '. You wrote ' + JSON.stringify(report.expectedStatus) + '.');
  assert.equal(report.actualStatus, run.actualStatus, 'actualStatus must be the number the app gave: ' + run.actualStatus + '. You wrote ' + JSON.stringify(report.actualStatus) + '.');
  assert.notEqual(report.expectedStatus, report.actualStatus, 'Expected and actual must differ, or there is no bug.');
});

test('the environment is copied exactly from the run', () => {
  const env = report.environment || {};
  for (const key of ['browser', 'browserVersion', 'os', 'appVersion']) {
    assert.equal(env[key], run[key], 'environment.' + key + ' must be "' + run[key] + '", copied from the run. You wrote ' + JSON.stringify(env[key]) + '.');
  }
});

test('the evidence names at least two real files from the run', () => {
  assert.ok(Array.isArray(report.evidence) && report.evidence.length >= 2, 'Attach at least two evidence files.');
  for (const f of report.evidence) assert.ok(run.files.includes(f), '"' + f + '" is not a file of this run. Choose from: ' + run.files.join(', ') + '.');
  assert.equal(new Set(report.evidence).size, report.evidence.length, 'List each file only once.');
});

test('the root cause is different from the symptom and points to the right lines', () => {
  const r = report.rca || {};
  assert.ok(String(r.symptom || '').trim().length >= 10 && String(r.cause || '').trim().length >= 10, 'Write a symptom and a cause of at least ten characters each.');
  assert.notEqual(String(r.cause).trim().toLowerCase(), String(r.symptom).trim().toLowerCase(), 'The cause repeats the symptom. The symptom is what you saw. The cause is why it happened.');
  assert.ok(['L5', 'L6'].includes(r.symptomLogId), 'symptomLogId must be the line where the failure shows: L5 or L6. You wrote ' + JSON.stringify(r.symptomLogId) + '.');
  assert.ok(run.logIds.includes(r.causeLogId), 'causeLogId must be a real log line id.');
  assert.equal(r.causeLogId, 'L4', 'The first thing that went wrong is the database line, L4. L5 and L6 only show the result. You wrote ' + JSON.stringify(r.causeLogId) + '.');
});
