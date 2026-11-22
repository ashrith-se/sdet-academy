import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findListener } from './owner.js';

const LINES = [
  '  Proto  Local Address          Foreign Address        State           PID',
  '  TCP    0.0.0.0:80             0.0.0.0:0              LISTENING       4',
  '  TCP    127.0.0.1:43200        0.0.0.0:0              LISTENING       999',
  '  TCP    127.0.0.1:4320         127.0.0.1:50211        ESTABLISHED     777',
  '  TCP    127.0.0.1:4320         0.0.0.0:0              LISTENING       12345',
  '  TCP    [::1]:5173             [::]:0                 LISTENING       2222',
  '  UDP    0.0.0.0:5353           *:*                                    1111',
];
test('finds the listener PID as a number', () => {
  assert.equal(findListener(LINES, 4320), 12345, 'The owner of port 4320 is the LISTENING line with local port 4320: PID 12345 (as a number).');
});
test('ignores connections that are merely ESTABLISHED', () => {
  assert.equal(findListener(LINES, 50211), null, '50211 appears only as a foreign address of someone else, so nobody listens there.');
});
test('does not confuse similar port numbers', () => {
  assert.equal(findListener(LINES, 432), null, 'Port 432 is not 4320 or 43200. Compare whole numbers.');
  assert.equal(findListener(LINES, 43200), 999, 'The 43200 line has PID 999.');
});
test('IPv6 listeners count', () => {
  assert.equal(findListener(LINES, 5173), 2222, 'The [::1]:5173 line is a listener too. The port is after the LAST colon.');
});
test('free ports and empty output', () => {
  assert.equal(findListener(LINES, 9999), null, 'Nobody listens on 9999: return null.');
  assert.equal(findListener([], 80), null, 'No lines, no listener.');
});
