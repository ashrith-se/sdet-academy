import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tokenize } from './tokenize.js';

test('plain words split on spaces', () => {
  assert.deepEqual(tokenize('ls -la src'), ['ls', '-la', 'src'], 'Three words separated by spaces become three tokens.');
});
test('extra spaces are ignored', () => {
  assert.deepEqual(tokenize('   git   status  '), ['git', 'status'], 'Several spaces in a row still just separate tokens; no empty tokens.');
});
test('double quotes keep spaces inside one token', () => {
  assert.deepEqual(tokenize('cp "my notes.txt" backup'), ['cp', 'my notes.txt', 'backup'], 'Inside quotes the space belongs to the token. The quote characters themselves are removed.');
});
test('single quotes work too, and the other quote kind is plain text inside', () => {
  assert.deepEqual(tokenize("echo 'hello world'"), ['echo', 'hello world'], 'Single quotes group like double quotes.');
  assert.deepEqual(tokenize('echo "it\'s fine"'), ['echo', "it's fine"], 'Inside double quotes an apostrophe is just a character.');
});
test('an empty pair of quotes is an empty token', () => {
  assert.deepEqual(tokenize('echo ""'), ['echo', ''], 'The user typed an explicit empty argument. Keep it as an empty string.');
});
test('quoted and unquoted pieces glue together', () => {
  assert.deepEqual(tokenize('open C:\\Users\\"Sam Lee"\\docs'), ['open', 'C:\\Users\\Sam Lee\\docs'], 'No space between pieces means one token.');
});
test('an unclosed quote is an error', () => {
  assert.throws(() => tokenize('echo "oops'), Error, 'A quote that never closes is a typing mistake. Throw an Error.');
});
test('empty line gives no tokens', () => {
  assert.deepEqual(tokenize(''), [], 'Nothing typed, nothing to run.');
});
