import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addScript } from './addscript.js';

const BASE = '{"name":"tiny-greeter","version":"0.1.0","scripts":{"greet":"node greet.js"}}';
test('adds a new script and keeps the rest', () => {
  const out = JSON.parse(addScript(BASE, 'hello', 'node hello.js'));
  assert.deepEqual(out.scripts, { greet: 'node greet.js', hello: 'node hello.js' }, 'The old script stays and the new one is added.');
  assert.equal(out.name, 'tiny-greeter', 'Other fields are untouched.');
});
test('creates the scripts section when it is missing', () => {
  assert.deepEqual(JSON.parse(addScript('{"name":"x"}', 'test', 'node --test')).scripts, { test: 'node --test' }, 'No scripts yet: create the object.');
});
test('the output is pretty JSON ending with a newline', () => {
  const out = addScript('{"name":"x"}', 'a', 'b');
  assert.equal(out, '{\n  "name": "x",\n  "scripts": {\n    "a": "b"\n  }\n}\n', 'Use JSON.stringify(obj, null, 2) and add a final newline.');
});
test('existing scripts are never overwritten', () => {
  assert.throws(() => addScript(BASE, 'greet', 'node other.js'), Error, 'A script called greet already exists: throw instead of replacing it.');
});
test('bad input throws', () => {
  assert.throws(() => addScript('{"name": "x",}', 'a', 'b'), Error, 'Invalid JSON must be reported.');
  assert.throws(() => addScript(BASE, '', 'b'), Error, 'Empty script names are not allowed.');
  assert.throws(() => addScript(BASE, 'a', ''), Error, 'Empty commands are not allowed.');
  assert.throws(() => addScript(BASE, 'a', 42), Error, 'Commands are strings.');
});
