import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatLog } from './log-format.js';
const entry = {
  time: '2026-03-02T01:14:09Z',
  level: 'ERROR',
  runId: 'R42',
  test: 'checkout',
  step: 'pay',
  message: 'Timeout 5000ms exceeded',
};
test('the line has the exact shape with run, test and step', () => {
  assert.equal(formatLog(entry), '2026-03-02T01:14:09Z ERROR run=R42 test=checkout step=pay Timeout 5000ms exceeded', 'The line must be: time, level, run=..., test=..., step=..., then the message, all separated by one space.');
});
test('another entry shows its own run, test and step', () => {
  const line = formatLog({ ...entry, level: 'INFO', runId: 'R7', test: 'login', step: 'open', message: 'Page loaded' });
  assert.match(line, /run=R7 test=login step=open Page loaded$/, 'Use the values of the entry. Do not type R42 or checkout in the code.');
});
test('a token in the message is hidden', () => {
  const line = formatLog({ ...entry, message: 'Request failed, token=abc123XYZ was rejected' });
  assert.ok(!line.includes('abc123XYZ'), 'The token value is in the log line. Pass the message through maskSecrets so secrets never reach the log.');
  assert.ok(line.includes('token=***'), 'The masked text must read token=*** in the line.');
});
test('the line stays on one line', () => {
  assert.ok(!formatLog(entry).includes('\n'), 'A log line must not contain a line break.');
});
