import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarise } from './streams.js';

const EVENTS = [
  { stream: 'stdout', text: 'Running tests\n' },
  { stream: 'stderr', text: 'Warning: deprecated option\n' },
  { stream: 'stdout', text: '2 passed\n' },
];
test('each stream is collected separately, in order', () => {
  const r = summarise(EVENTS, 0);
  assert.equal(r.stdout, 'Running tests\n2 passed\n', 'stdout gets only the stdout events, in the order they happened.');
  assert.equal(r.stderr, 'Warning: deprecated option\n', 'stderr gets only the stderr events.');
});
test('exit code 0 passes even when stderr has text', () => {
  assert.equal(summarise(EVENTS, 0).passed, true, 'Many healthy tools print warnings on stderr. Only the exit code decides.');
});
test('a non-zero exit code fails even with no stderr text', () => {
  assert.equal(summarise([{ stream: 'stdout', text: 'ok\n' }], 1).passed, false, 'Exit code 1 means failure no matter what was printed.');
});
test('no events at all', () => {
  assert.deepEqual(summarise([], 0), { stdout: '', stderr: '', passed: true }, 'Silence plus exit code 0 is a pass; texts are empty strings.');
});
