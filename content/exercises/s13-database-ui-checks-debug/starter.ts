// Debug mission: remove all test data.
import type { DatabaseSync } from 'node:sqlite';

export function cleanAll(db: DatabaseSync): void {
  // 👉 YOUR TURN: one of these two lines is in the wrong place.
  db.exec('DELETE FROM users');
  db.exec('DELETE FROM orders');
}
