// Debug mission: remove all test data.
import type { DatabaseSync } from 'node:sqlite';

export function cleanAll(db: DatabaseSync): void {
  db.exec('DELETE FROM orders');
  db.exec('DELETE FROM users');
}
