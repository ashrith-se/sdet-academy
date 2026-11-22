import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getPath } from './getpath.js';

const DATA = JSON.parse('{"users":[{"name":"Ann","address":{"city":"Oslo"}},{"name":"Bo","address":{"city":"Rome"},"tags":[]}],"total":2,"flag":false,"none":null}');
test('dots walk into objects, brackets into arrays', () => {
  assert.equal(getPath(DATA, 'users[1].address.city'), 'Rome', 'users is an array: [1] is the second user (counting starts at 0).');
  assert.equal(getPath(DATA, 'users[0].name'), 'Ann', 'First user.');
  assert.equal(getPath(DATA, 'total'), 2, 'A top-level key.');
});
test('falsy values are returned, not mistaken for missing', () => {
  assert.equal(getPath(DATA, 'flag'), false, 'false is a real value.');
  assert.equal(getPath(DATA, 'none'), null, 'null is a real value too.');
});
test('missing steps give undefined and never throw', () => {
  assert.equal(getPath(DATA, 'users[5].name'), undefined, 'There is no sixth user.');
  assert.equal(getPath(DATA, 'users[0].phone.number'), undefined, 'phone is missing, so number cannot be reached.');
  assert.equal(getPath(DATA, 'total.value'), undefined, 'You cannot dig into a number.');
  assert.equal(getPath(DATA, 'none.x'), undefined, 'You cannot dig into null.');
  assert.equal(getPath({}, 'constructor'), undefined, 'Only own properties count.');
});
test('empty path returns the data itself', () => {
  assert.equal(getPath(DATA, ''), DATA, 'No steps to take.');
});
