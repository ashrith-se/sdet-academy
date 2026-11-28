import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runTest } from './run-test.ts';

test('cleanup runs after a passing test', async () => {
  const events: string[] = [];
  await runTest(() => { events.push('body'); }, () => { events.push('cleanup'); });
  assert.deepEqual(events, ['body', 'cleanup'], 'The body runs first, then the cleanup. You got: ' + events.join(', '));
});

test('cleanup still runs when the test body throws', async () => {
  const events: string[] = [];
  try {
    await runTest(() => { events.push('body'); throw new Error('boom'); }, () => { events.push('cleanup'); });
  } catch {
    // The error is checked in the next test.
  }
  assert.deepEqual(events, ['body', 'cleanup'], 'The body threw an error, and the cleanup did not run. Use try { ... } finally { ... } so the cleanup always runs. You got: ' + events.join(', '));
});

test('the error from the body is not hidden', async () => {
  await assert.rejects(
    () => runTest(() => { throw new Error('boom'); }, () => {}),
    /boom/,
    'A failing test must still fail. Do not catch the error and forget it. try/finally keeps the error.',
  );
});

test('cleanup waits for a slow body', async () => {
  const events: string[] = [];
  await runTest(
    async () => { await new Promise((r) => setTimeout(r, 20)); events.push('body'); },
    () => { events.push('cleanup'); },
  );
  assert.deepEqual(events, ['body', 'cleanup'], 'The cleanup ran before the body finished. Use await on the body.');
});
