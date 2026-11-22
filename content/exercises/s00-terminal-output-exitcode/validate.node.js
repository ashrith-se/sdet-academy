import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeExit } from './exitcode.js';

test('zero is success', () => {
  assert.deepEqual(describeExit(0), { ok: true, kind: 'success' }, '0 is the only success code.');
});
test('common failure codes', () => {
  assert.deepEqual(describeExit(1), { ok: false, kind: 'error' }, '1 is a general error.');
  assert.deepEqual(describeExit(2), { ok: false, kind: 'misuse' }, '2 usually means wrong command usage.');
  assert.deepEqual(describeExit(7), { ok: false, kind: 'error' }, 'Other small numbers are program-specific errors.');
  assert.deepEqual(describeExit(255), { ok: false, kind: 'error' }, '255 is outside the signal range: generic error.');
});
test('"command not found" and "permission" codes', () => {
  assert.equal(describeExit(127).kind, 'not-found', '127: the shell could not find the command (check PATH and spelling).');
  assert.equal(describeExit(9009).kind, 'not-found', '9009 is what cmd.exe uses for the same situation.');
  assert.equal(describeExit(126).kind, 'not-executable', '126: found, but not executable. Check the x permission.');
});
test('stopping a program', () => {
  assert.equal(describeExit(130).kind, 'interrupted', '130 = 128 + 2 (SIGINT, Ctrl+C).');
  assert.equal(describeExit(137).kind, 'killed', '137 = 128 + 9 (SIGKILL).');
  assert.equal(describeExit(143).kind, 'terminated', '143 = 128 + 15 (SIGTERM).');
});
test('other signals report the signal number', () => {
  assert.deepEqual(describeExit(139), { ok: false, kind: 'signal', signal: 11 }, '139 = 128 + 11 (segmentation fault).');
});
test('garbage is unknown, never success', () => {
  for (const bad of [null, undefined, -1, 2.5, '0', NaN]) {
    assert.equal(describeExit(bad).kind, 'unknown', 'Not a valid exit code: ' + String(bad) + '. Must be "unknown" and ok must be false.');
    assert.equal(describeExit(bad).ok, false, 'Unknown is never ok.');
  }
});
