import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { customerTotalsSql } from './queries.js';

function makeDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, role TEXT NOT NULL);
    CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), total REAL NOT NULL, status TEXT NOT NULL);
    INSERT INTO users (id, name, email, role) VALUES
      (1, 'Ada Lovelace', 'ada@example.test', 'user'),
      (2, 'Grace Hopper', 'grace@example.test', 'user'),
      (3, 'Alan Turing', 'alan@example.test', 'user');
    INSERT INTO orders (id, user_id, total, status) VALUES
      (10, 2, 20.0, 'Placed'), (11, 2, 5.5, 'Placed'), (12, 1, 9.99, 'Placed');
  `);
  return db;
}

test('each customer with orders gets one row with the total', () => {
  const rows = makeDb().prepare(customerTotalsSql).all().map((r) => ({ ...r }));
  assert.deepEqual(
    rows,
    [
      { name: 'Ada Lovelace', spent: 9.99 },
      { name: 'Grace Hopper', spent: 25.5 },
    ],
    'Expected Ada with 9.99 and Grace with 25.5 (20 + 5.5). Alan has no orders, so he is not listed. Does the ON line link orders.user_id to users.id?',
  );
});
