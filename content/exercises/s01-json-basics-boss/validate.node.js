import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diagnoseJson } from './diagnose.js';

const reason = (t) => diagnoseJson(t).reason;
test('valid JSON is valid, even when strings look suspicious', () => {
  assert.deepEqual(diagnoseJson('{"a":[1,2,{"b":null}]}'), { valid: true }, 'A normal document.');
  assert.deepEqual(diagnoseJson('{"msg":"it\'s fine, // ok /* yes */","url":"http://x.test"}'), { valid: true }, 'Apostrophes, commas and slashes INSIDE strings are fine.');
});
test('empty text', () => {
  assert.equal(reason(''), 'empty', 'Nothing at all.');
  assert.equal(reason('  \n '), 'empty', 'Only whitespace.');
});
test('comments, single quotes, unquoted keys', () => {
  assert.equal(reason('{"a":1} // note'), 'comment', 'JSON has no comments.');
  assert.equal(reason('/* c */ {"a":1}'), 'comment', 'Block comments too.');
  assert.equal(reason("{'a':1}"), 'single-quotes', 'Single quotes are not allowed.');
  assert.equal(reason('{"a": 1, b: 2}'), 'unquoted-key', 'Keys must be quoted.');
  assert.equal(reason('{a:1}'), 'unquoted-key', 'Keys must be quoted, also the first one.');
});
test('invalid values and trailing commas', () => {
  assert.equal(reason('{"a":undefined}'), 'invalid-value', 'undefined does not exist in JSON.');
  assert.equal(reason('[1, NaN]'), 'invalid-value', 'NaN does not exist in JSON.');
  assert.equal(reason('{"a":1,}'), 'trailing-comma', 'A comma before } is not allowed.');
  assert.equal(reason('[1,2,\n]'), 'trailing-comma', 'Whitespace between the comma and ] changes nothing.');
});
test('suspicious strings do not hide the real problem', () => {
  assert.equal(reason('{"msg":"it\'s","url":"http://x.test",}'), 'trailing-comma', 'The apostrophe and // are inside strings: the real problem is the trailing comma.');
});
test('other problems', () => {
  assert.equal(reason('{"a":1'), 'other', 'A missing closing brace is none of the listed patterns.');
  assert.equal(reason('hello'), 'other', 'Plain text.');
});
