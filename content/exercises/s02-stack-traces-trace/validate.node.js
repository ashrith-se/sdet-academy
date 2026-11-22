import { test } from 'node:test';
import assert from 'node:assert/strict';
import { topFunction } from './trace.js';

function price() { throw new Error('missing cost'); }
function total() { price(); }
function checkout() { total(); }

function capture(fn) {
  try { fn(); } catch (e) { return e; }
}

test('names the innermost function', () => {
  assert.equal(topFunction(capture(checkout)), 'price', 'The first "at" line names the function that threw: "price". Skip the first stack line (the message).');
});
test('works for a different crash site', () => {
  function other() { throw new TypeError('x'); }
  assert.equal(topFunction(capture(other)), 'other', 'The innermost function here is "other".');
});
test('a handmade stack with no function name gives null', () => {
  const e = new Error('x');
  e.stack = 'Error: x\n    at file:///C:/proj/a.js:10:5\n    at foo (file:///C:/proj/a.js:2:1)';
  assert.equal(topFunction(e), null, 'The first frame has no function name (no parentheses), so return null, not "foo".');
});
test('a stack with a named first frame', () => {
  const e = new Error('x');
  e.stack = 'Error: x\n    at foo (file:///C:/proj/a.js:2:1)\n    at bar (file:///C:/proj/a.js:5:1)';
  assert.equal(topFunction(e), 'foo', 'The first frame is "foo".');
});
