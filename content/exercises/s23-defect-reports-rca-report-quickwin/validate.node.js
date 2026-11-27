import { test } from 'node:test';
import assert from 'node:assert/strict';
import { report } from './report.js';

test('severity comes from the fixed list and matches the harm', () => {
  const allowed = ['critical', 'major', 'minor', 'trivial'];
  assert.ok(allowed.includes(report.severity), 'severity is ' + JSON.stringify(report.severity) + '. Use one word from: ' + allowed.join(', ') + '.');
  assert.ok(['critical', 'major'].includes(report.severity), 'A wrong money total hurts users. Use "major" or "critical", not "' + report.severity + '".');
});

test('expected and actual say different things', () => {
  assert.ok(String(report.expected).trim().length > 0 && String(report.actual).trim().length > 0, 'Both expected and actual need text.');
  assert.notEqual(report.actual, report.expected, 'expected and actual are the same, so there is no bug in this report. Write what really happened: the total was 80.00.');
});

test('the rest of the report is complete', () => {
  assert.ok(Array.isArray(report.steps) && report.steps.length >= 3, 'Keep at least three steps so a developer can repeat the bug.');
  const env = report.environment || {};
  for (const key of ['browser', 'browserVersion', 'os']) assert.ok(String(env[key] || '').trim(), 'environment.' + key + ' is missing. A developer needs the browser, its version and the system.');
});
