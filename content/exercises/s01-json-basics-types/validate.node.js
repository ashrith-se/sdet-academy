import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jsonType } from './types.js';

test('the six JSON types', () => {
  assert.equal(jsonType('{"a":1}'), 'object', 'Curly braces: object.');
  assert.equal(jsonType('[1,2]'), 'array', 'Square brackets: array (typeof says "object" here, so check Array.isArray).');
  assert.equal(jsonType('"hi"'), 'string', 'Double-quoted text: string.');
  assert.equal(jsonType('42.5'), 'number', 'Digits: number.');
  assert.equal(jsonType('true'), 'boolean', 'true/false: boolean.');
  assert.equal(jsonType('null'), 'null', 'null is its own type (typeof says "object": check it first).');
});
test('surrounding whitespace is fine', () => {
  assert.equal(jsonType('  [ ]  \n'), 'array', 'JSON ignores spaces and newlines between tokens.');
});
test('bad text is invalid, never an exception', () => {
  assert.equal(jsonType("{'a':1}"), 'invalid', 'JSON strings need DOUBLE quotes.');
  assert.equal(jsonType('{"a":1,}'), 'invalid', 'No trailing commas in JSON.');
  assert.equal(jsonType('undefined'), 'invalid', 'undefined is not a JSON value.');
  assert.equal(jsonType(''), 'invalid', 'Empty text is not JSON.');
});
