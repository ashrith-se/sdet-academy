import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { cleanAll } from './cleanup.js';

function makeDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
    CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), total REAL NOT NULL);
    INSERT INTO users (id, name) VALUES (1, 'Ada Lovelace'), (2, 'Grace Hopper');
    INSERT INTO orders (id, user_id, total) VALUES (10, 1, 9.99), (11, 1, 5.5);
  `);
  return db;
}
const count = (db, table) => db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;

test('cleanup empties both tables without an error', () => {
  const db = makeDb();
  assert.doesNotThrow(() => cleanAll(db), 'cleanAll threw an error. An order still points to a user. Delete the orders first.');
  assert.equal(count(db, 'orders'), 0, 'The orders table must be empty.');
  assert.equal(count(db, 'users'), 0, 'The users table must be empty.');
});

test('cleanup also works on an empty database', () => {
  const db = makeDb();
  cleanAll(db);
  assert.doesNotThrow(() => cleanAll(db), 'Running cleanup twice must be safe.');
});
