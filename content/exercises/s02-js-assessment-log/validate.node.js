import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarizeLog } from './log.js';

const log = [
  '2024-05-17 10:40:30 INFO Done',
  '2024-05-17 10:32:01 ERROR Login failed',
  '',
  'garbage line',
  '2024-05-17 10:31:00 INFO Start up',
  '2024-05-17 10:35:00 ERROR Cart timeout after 30 s',
  '2024-13-40 10:00:00 INFO impossible date',
].join('\n');

test('counts valid lines per level', () => {
  assert.deepEqual(summarizeLog(log).byLevel, { INFO: 2, ERROR: 2 }, 'Expected { INFO: 2, ERROR: 2 } (valid lines only).');
});
test('finds the earliest error even when lines are out of order', () => {
  assert.deepEqual(summarizeLog(log).firstError, { date: '2024-05-17', time: '10:32:01', message: 'Login failed' }, 'The earliest ERROR by timestamp is 10:32:01, even though a later line appears earlier in the text.');
});
test('span is whole minutes between earliest and latest valid line', () => {
  assert.equal(summarizeLog(log).spanMinutes, 9, 'From 10:31:00 to 10:40:30 is 9 minutes 30 seconds: round down to 9.');
});
test('invalid lines include bad shapes and impossible dates', () => {
  assert.equal(summarizeLog(log).invalid, 2, '"garbage line" and the impossible date are invalid (2). The empty line is ignored.');
  assert.equal(summarizeLog('2024-02-30 10:00:00 INFO leap\n2024-02-29 25:00:00 INFO hour').invalid, 2, '30 February and hour 25 do not exist: both invalid.');
});
test('windows line endings and spaces in messages', () => {
  const r = summarizeLog('2024-05-17 10:00:00 ERROR a  b c\r\n2024-05-17 10:01:00 INFO ok\r\n');
  assert.deepEqual(r.firstError, { date: '2024-05-17', time: '10:00:00', message: 'a  b c' }, 'The message is everything after the level, and a \\r must not stay in it.');
  assert.equal(r.invalid, 0, 'CRLF lines are valid.');
});
test('no error line, one line, or no valid lines', () => {
  assert.equal(summarizeLog('2024-05-17 10:00:00 INFO only').firstError, null, 'No ERROR line: firstError is null.');
  assert.equal(summarizeLog('2024-05-17 10:00:00 INFO only').spanMinutes, 0, 'A single valid line has a span of 0.');
  assert.deepEqual(summarizeLog('???'), { byLevel: {}, firstError: null, spanMinutes: 0, invalid: 1 }, 'Only an invalid line.');
});
test('empty and non-string input', () => {
  const empty = { byLevel: {}, firstError: null, spanMinutes: 0, invalid: 0 };
  assert.deepEqual(summarizeLog(''), empty, 'Empty text.');
  assert.deepEqual(summarizeLog(undefined), empty, 'undefined behaves like empty text.');
  assert.deepEqual(summarizeLog(42), empty, 'A number behaves like empty text.');
});
