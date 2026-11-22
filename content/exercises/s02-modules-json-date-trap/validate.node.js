import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadUser } from './load-user.js';

test('reads the year from a JSON date string', () => {
  const json = JSON.stringify({ name: 'Ada', createdAt: new Date('2024-05-17T00:00:00Z') });
  assert.deepEqual(loadUser(json), { name: 'Ada', year: 2024 }, '"createdAt.getUTCFullYear is not a function" means createdAt is a STRING after JSON.parse. Turn it into a Date first: new Date(text).');
});
test('works for another year', () => {
  assert.equal(loadUser('{"name":"Bo","createdAt":"1999-12-31T23:59:59.000Z"}').year, 1999, 'The year should be 1999.');
});
