import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isTodo, parseTodoResponse, countDone } from './todos.ts';
const good = { id: 1, title: 'write tests', done: true };
test('isTodo accepts todos and rejects junk', () => {
  assert.equal(isTodo(good), true, 'A complete todo is a Todo.');
  for (const junk of [null, 3, {}, { id: 1, title: 'x' }, { id: 1, title: 'x', done: 'yes' }, { id: '1', title: 'x', done: true }]) {
    assert.equal(isTodo(junk), false, `${JSON.stringify(junk)} is not a Todo.`);
  }
});
test('a good response parses', () => {
  assert.deepEqual(parseTodoResponse({ todos: [good] }), { ok: true, todos: [good] }, 'A valid response returns { ok: true, todos }.');
  assert.deepEqual(parseTodoResponse({ todos: [] }), { ok: true, todos: [] }, 'An empty list is valid.');
});
test('bad responses return the right error', () => {
  assert.deepEqual(parseTodoResponse(null), { ok: false, error: 'response must be an object' }, 'null is not an object response.');
  assert.deepEqual(parseTodoResponse('x'), { ok: false, error: 'response must be an object' }, 'A string is not an object response.');
  assert.deepEqual(parseTodoResponse({}), { ok: false, error: 'todos must be an array' }, 'Missing todos.');
  assert.deepEqual(parseTodoResponse({ todos: 'nope' }), { ok: false, error: 'todos must be an array' }, 'todos must be an array.');
  assert.deepEqual(parseTodoResponse({ todos: [good, { id: 2 }] }), { ok: false, error: 'invalid todo at index 1' }, 'Report the index of the first bad item.');
});
test('countDone counts finished todos', () => {
  assert.equal(countDone({ ok: true, todos: [good, { ...good, id: 2, done: false }, { ...good, id: 3 }] }), 2, 'Two of the three are done.');
  assert.equal(countDone({ ok: false, error: 'x' }), 0, 'A failed result has nothing done.');
});
