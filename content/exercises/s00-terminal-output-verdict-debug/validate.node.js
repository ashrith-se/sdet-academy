import { test } from 'node:test';
import assert from 'node:assert/strict';
import { didPass } from './verdict.js';

test('exit code 0 is a pass', () => {
  assert.equal(didPass({ exitCode: 0, stdout: 'ok', stderr: '', timedOut: false }), true, 'Exit 0 and no timeout is a pass.');
});
test('warnings on stderr do not fail a run that exits with 0', () => {
  assert.equal(didPass({ exitCode: 0, stdout: '', stderr: 'DeprecationWarning: something', timedOut: false }), true, 'stderr is just a place to write messages. Judge by the exit code.');
});
test('a non-zero exit code fails, even if stderr is empty', () => {
  assert.equal(didPass({ exitCode: 1, stdout: '1 failed', stderr: '', timedOut: false }), false, 'Exit code 1 means the process reported failure, whatever it printed.');
});
test('a run killed by the timeout fails', () => {
  assert.equal(didPass({ exitCode: null, stdout: '', stderr: '', timedOut: true }), false, 'A killed run never finished: it can not be a pass.');
  assert.equal(didPass({ exitCode: 0, stdout: '', stderr: '', timedOut: true }), false, 'If the runner says it timed out, do not trust a leftover 0.');
});
