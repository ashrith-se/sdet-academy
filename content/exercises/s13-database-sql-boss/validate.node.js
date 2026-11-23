import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { seedUsers, findUserByEmail } from './seed.js';

function makeDb() {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, role TEXT NOT NULL)');
  return db;
}

test('seeded users can be found by email', () => {
  const db = makeDb();
  seedUsers(db, [
    { name: 'Ada Lovelace', email: 'ada@example.test', role: 'user' },
    { name: 'Grace Hopper', email: 'grace@example.test', role: 'admin' },
  ]);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM users').get().n, 2, 'Two users were seeded, so the table should hold two rows.');
  assert.deepEqual(findUserByEmail(db, 'grace@example.test'), { name: 'Grace Hopper', email: 'grace@example.test', role: 'admin' }, 'findUserByEmail should return the stored user.');
});

test('an unknown email returns undefined', () => {
  const db = makeDb();
  assert.equal(findUserByEmail(db, 'nobody@example.test'), undefined, 'No row matches, so the answer must be undefined.');
});

test('a quote in a name is plain data', () => {
  const db = makeDb();
  seedUsers(db, [{ name: "Conan O'Brien", email: 'conan@example.test', role: 'user' }]);
  assert.equal(findUserByEmail(db, 'conan@example.test')?.name, "Conan O'Brien", 'The apostrophe must be stored as part of the name.');
});

test('SQL inside a value is stored as text and never runs', () => {
  const db = makeDb();
  const evil = "Robert'); DROP TABLE users;--";
  seedUsers(db, [{ name: evil, email: 'bob@example.test', role: 'user' }]);
  assert.equal(findUserByEmail(db, 'bob@example.test')?.name, evil, 'The strange name must be stored exactly as written.');
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM users').get().n, 1, 'The users table must still exist and hold one row.');
});

test('a lookup value with SQL in it finds nothing', () => {
  const db = makeDb();
  seedUsers(db, [{ name: 'Ada Lovelace', email: 'ada@example.test', role: 'user' }]);
  assert.equal(findUserByEmail(db, "x' OR '1'='1"), undefined, 'A search value is data. It must not change the meaning of the query.');
});
