import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCookies } from './cookies.js';

test('simple pairs', () => {
  assert.deepEqual(parseCookies('theme=dark; lang=en'), { theme: 'dark', lang: 'en' }, 'Split on ";" then on "=". Trim spaces around each pair.');
});
test('percent-encoded values are decoded', () => {
  assert.deepEqual(parseCookies('name=Ann%20Lee'), { name: 'Ann Lee' }, 'Use decodeURIComponent on the value.');
});
test('values may contain equals signs', () => {
  assert.deepEqual(parseCookies('token=abc==; a=1'), { token: 'abc==', a: '1' }, 'Split each pair at the FIRST "=" only (indexOf), not with split("=").');
});
test('an empty header gives an empty object', () => {
  assert.deepEqual(parseCookies(''), {}, 'No cookies means {}.');
});
test('extra spaces and stray semicolons are tolerated', () => {
  assert.deepEqual(parseCookies('  a=1 ;  b=2 ; ;'), { a: '1', b: '2' }, 'Trim each pair and ignore empty ones.');
});
