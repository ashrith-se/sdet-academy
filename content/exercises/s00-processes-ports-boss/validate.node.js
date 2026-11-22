import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stopPlan } from './stopplan.js';

const LINES = [
  '  TCP    0.0.0.0:80             0.0.0.0:0              LISTENING       4',
  '  TCP    127.0.0.1:4320         0.0.0.0:0              LISTENING       12345',
  '  TCP    127.0.0.1:8080         0.0.0.0:0              LISTENING       555',
  '  TCP    127.0.0.1:9000         0.0.0.0:0              LISTENING       808',
];
const PROCS = [
  { pid: 4, name: 'System' },
  { pid: 12345, name: 'node.exe' },
  { pid: 555, name: 'SomeBank.exe' },
];
test('nothing listening means nothing to do', () => {
  assert.deepEqual(stopPlan(LINES, 4999, PROCS, 'windows'), { action: 'none' }, 'If no process listens on the port, there is nothing to stop. The conflict must be elsewhere.');
});
test('a node process may be stopped, with the right command per OS', () => {
  assert.deepEqual(stopPlan(LINES, 4320, PROCS, 'windows'), { action: 'stop', pid: 12345, name: 'node.exe', command: 'Stop-Process -Id 12345' }, 'node.exe is your own dev tool. On Windows suggest Stop-Process -Id <pid>.');
  assert.deepEqual(stopPlan(LINES, 4320, PROCS, 'unix'), { action: 'stop', pid: 12345, name: 'node.exe', command: 'kill 12345' }, 'On macOS/Linux suggest kill <pid>.');
});
test('unknown programs and system processes are never auto-stopped', () => {
  assert.deepEqual(stopPlan(LINES, 8080, PROCS, 'windows'), { action: 'ask', pid: 555, name: 'SomeBank.exe' }, 'You do not recognise SomeBank.exe: ask first, never kill.');
  assert.deepEqual(stopPlan(LINES, 80, PROCS, 'windows'), { action: 'ask', pid: 4, name: 'System' }, 'The System process is the operating system itself.');
});
test('a pid missing from the process list is reported as unknown', () => {
  assert.deepEqual(stopPlan(LINES, 9000, PROCS, 'unix'), { action: 'ask', pid: 808, name: 'unknown' }, 'Cannot identify pid 808: ask, with name "unknown".');
});
test('name matching ignores case and .cmd/.exe endings', () => {
  const procs = [{ pid: 12345, name: 'NPM.CMD' }];
  assert.equal(stopPlan(LINES, 4320, procs, 'windows').action, 'stop', 'NPM.CMD is the npm tool: same as npm.');
  const tricky = [{ pid: 12345, name: 'nodemon-evil.exe' }];
  assert.equal(stopPlan(LINES, 4320, tricky, 'windows').action, 'ask', 'Only exact tool names count, not names that merely start with node.');
});
