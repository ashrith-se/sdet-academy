import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLogger, maskSecrets } from './logger.ts';

test('a secret is hidden in the log line', () => {
  const lines: string[] = [];
  const log = createLogger('shop', (l) => lines.push(l), ['Password123!']);
  log.info('login with password Password123!');
  assert.equal(lines[0], '[shop] INFO login with password ********', 'The line must keep the prefix and level, and hide the secret. You got: ' + lines[0]);
});

test('every copy of a secret is hidden, not only the first', () => {
  const out = maskSecrets('token abc123 then again abc123 and abc123', ['abc123']);
  assert.equal(out, 'token ******** then again ******** and ********', 'All three copies must be hidden. The function String.replace changes only the first match. Use replaceAll. You got: ' + out);
});

test('several secrets are all hidden', () => {
  const out = maskSecrets('user=a1 pass=b2', ['a1', 'b2']);
  assert.equal(out, 'user=******** pass=********');
});

test('an empty secret does nothing', () => {
  assert.equal(maskSecrets('hello', ['']), 'hello', 'An empty secret must be skipped. If you replace the empty text, stars appear between every letter.');
});

test('secrets with special characters are hidden as plain text', () => {
  const out = maskSecrets('value Pa$$w0rd.* end', ['Pa$$w0rd.*']);
  assert.equal(out, 'value ******** end', 'Treat the secret as plain text, not as a pattern. You got: ' + out);
});

test('levels and warnings are written too', () => {
  const lines: string[] = [];
  const log = createLogger('api', (l) => lines.push(l), ['k-1']);
  log.warn('slow k-1');
  log.error('failed k-1');
  assert.deepEqual(lines, ['[api] WARN slow ********', '[api] ERROR failed ********']);
});

test('with no secrets the text is not changed', () => {
  const lines: string[] = [];
  createLogger('x', (l) => lines.push(l)).info('plain text');
  assert.equal(lines[0], '[x] INFO plain text');
});
