import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Registry } from './registry.ts';
interface User { id: string; name: string; age: number }
function makeRegistry() {
  const r = new Registry<User>();
  r.add({ id: 'u1', name: 'Ada', age: 36 });
  r.add({ id: 'u2', name: 'Grace', age: 45 });
  return r;
}
test('add and get', () => {
  const r = makeRegistry();
  assert.deepEqual(r.get('u1'), { id: 'u1', name: 'Ada', age: 36 }, 'get returns the stored item.');
  assert.equal(r.get('nope'), undefined, 'Unknown id gives undefined.');
});
test('duplicate ids are refused', () => {
  const r = makeRegistry();
  assert.throws(() => r.add({ id: 'u1', name: 'X', age: 1 }), { message: 'duplicate id: u1' }, 'Adding an existing id should throw "duplicate id: u1".');
});
test('update merges and stores a new object', () => {
  const r = makeRegistry();
  const before = r.get('u1');
  const next = r.update('u1', { age: 37 });
  assert.deepEqual(next, { id: 'u1', name: 'Ada', age: 37 }, 'Only the patched field changes.');
  assert.deepEqual(r.get('u1'), next, 'The merged object is stored.');
  assert.notEqual(next, before, 'A NEW object is created, not the old one mutated.');
  assert.equal(before?.age, 36, 'The previous object stays unchanged.');
  assert.throws(() => r.update('zz', { age: 1 }), { message: 'unknown id: zz' }, 'Updating a missing id throws "unknown id: zz".');
});
test('all and pluck keep insertion order', () => {
  const r = makeRegistry();
  assert.deepEqual(r.all().map((u) => u.id), ['u1', 'u2'], 'Insertion order.');
  assert.deepEqual(r.pluck('name'), ['Ada', 'Grace'], 'pluck("name").');
  assert.notEqual(r.all(), r.all(), 'all() returns a fresh array each call.');
});
