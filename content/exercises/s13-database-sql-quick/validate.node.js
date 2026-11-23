import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { adminNamesSql, placedOrdersSql } from './queries.js';

function makeDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, role TEXT NOT NULL);
    CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), total REAL NOT NULL, status TEXT NOT NULL);
    INSERT INTO users (id, name, email, role) VALUES
      (1, 'Ada Lovelace', 'ada@example.test', 'user'),
      (2, 'Grace Hopper', 'grace@example.test', 'admin'),
      (3, 'Alan Turing', 'alan@example.test', 'user'),
      (4, 'Edsger Dijkstra', 'edsger@example.test', 'admin');
    INSERT INTO orders (id, user_id, total, status) VALUES
      (10, 1, 9.99, 'Placed'), (11, 2, 25.5, 'Placed'), (12, 1, 12.5, 'Cancelled');
  `);
  return db;
}

test('the query returns only admin names, sorted', () => {
  const rows = makeDb().prepare(adminNamesSql).all().map((r) => ({ ...r }));
  assert.deepEqual(
    rows,
    [{ name: 'Edsger Dijkstra' }, { name: 'Grace Hopper' }],
    'Expected the two admins in A to Z order. Check the value after role = in the WHERE part.',
  );
});

test('the finished example query works', () => {
  const rows = makeDb().prepare(placedOrdersSql).all().map((r) => ({ ...r }));
  assert.deepEqual(rows, [{ n: 2 }], 'Two orders are Placed. This example query should already work.');
});
