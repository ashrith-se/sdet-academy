import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { withRollback } from './transactions.js';

function makeDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
    INSERT INTO users (name) VALUES ('Ada Lovelace');
  `);
  return db;
}
const count = (db) => db.prepare('SELECT COUNT(*) AS n FROM users').get().n;

test('changes are visible inside the work and gone after it', () => {
  const db = makeDb();
  let inside = 0;
  withRollback(db, () => {
    db.exec("INSERT INTO users (name) VALUES ('Temporary Tom')");
    inside = count(db);
  });
  assert.equal(inside, 2, 'Inside the work the new user should be visible.');
  assert.equal(count(db), 1, 'After withRollback the new user must be gone. Did you undo the changes?');
});

test('an error in the work still rolls back, and the error is not hidden', () => {
  const db = makeDb();
  assert.throws(
    () =>
      withRollback(db, () => {
        db.exec("INSERT INTO users (name) VALUES ('Temporary Tom')");
        throw new Error('test failed on purpose');
      }),
    /test failed on purpose/,
    'The error from the work must still reach the caller.',
  );
  assert.equal(count(db), 1, 'Even after an error the change must be undone.');
});
