import { test } from 'node:test';
import assert from 'node:assert/strict';
import { doubled, totalOf, allNames, isAdmin, saveAll } from './five-bugs.js';

const delay = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

test('1. doubled awaits the number', async () => {
  assert.equal(await doubled(() => delay(3, 21)), 42, 'Expected 42. NaN means you multiplied a Promise: put `await` in front of getNumber().');
});
test('2. totalOf waits for every price', async () => {
  assert.equal(await totalOf([1, 2, 3], (id) => delay(5 - id, id * 10)), 60, 'Expected 60. 0 means forEach(async) did not wait. Use for...of with await.');
});
test('3. allNames returns names, not promises', async () => {
  const names = await allNames([1, 2], (id) => delay(3, 'user' + id));
  assert.deepEqual(names, ['user1', 'user2'], 'You returned promises inside the array. Wrap the map in `await Promise.all(...)`.');
});
test('4. isAdmin compares the real role', async () => {
  assert.equal(await isAdmin(() => delay(3, 'guest')), false, 'A guest must not be an admin. You compared a Promise with "admin": await getRole() first.');
  assert.equal(await isAdmin(() => delay(3, 'admin')), true, 'An admin should be true.');
});
test('5. saveAll finishes everything, one at a time, in order', async () => {
  const log = [];
  const save = async (item) => { log.push('start ' + item); await delay(item === 'a' ? 15 : 1, null); log.push('end ' + item); };
  await saveAll(['a', 'b'], save);
  assert.deepEqual(log, ['start a', 'end a', 'start b', 'end b'], 'Each save must finish before the next starts, and saveAll must wait for the last one: use for...of with await.');
});
