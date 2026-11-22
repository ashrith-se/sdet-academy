import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNodeVersion, isAtLeast } from './version.js';

test('parses the usual output', () => {
  assert.deepEqual(parseNodeVersion('v24.22.1'), { major: 24, minor: 22, patch: 1 }, 'Three numbers separated by dots, after an optional v. They must be numbers, not strings.');
});
test('tolerates newline, missing v and suffixes', () => {
  assert.deepEqual(parseNodeVersion('v20.11.0\n'), { major: 20, minor: 11, patch: 0 }, 'The command prints a trailing newline: trim it.');
  assert.deepEqual(parseNodeVersion('18.0.1'), { major: 18, minor: 0, patch: 1 }, 'The v is optional.');
  assert.deepEqual(parseNodeVersion('v25.0.0-nightly2025'), { major: 25, minor: 0, patch: 0 }, 'Ignore anything after the patch number.');
});
test('garbage throws', () => {
  assert.throws(() => parseNodeVersion('node: command not found'), Error, 'An error message is not a version.');
  assert.throws(() => parseNodeVersion('v24'), Error, 'Three parts are required.');
});
test('comparison goes major, then minor, then patch', () => {
  assert.equal(isAtLeast('v24.22.1', '20.0.0'), true, '24 is newer than 20.');
  assert.equal(isAtLeast('v18.19.0', '20.0.0'), false, '18 is older than 20, even though 19 > 0 in minor.');
  assert.equal(isAtLeast('v20.0.0', '20.0.0'), true, 'Equal counts as "at least".');
  assert.equal(isAtLeast('v20.9.0', '20.10.0'), false, 'Compare minor numbers as NUMBERS: 9 is smaller than 10 (strings would say otherwise).');
  assert.equal(isAtLeast('v20.10.1', '20.10.0'), true, 'Patch decides when the rest is equal.');
});
