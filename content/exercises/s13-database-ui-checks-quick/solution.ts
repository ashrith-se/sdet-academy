// Quick win: undo every change a test makes.
import type { DatabaseSync } from 'node:sqlite';

export function withRollback(db: DatabaseSync, work: () => void): void {
  db.exec('BEGIN');
  try {
    work();
  } finally {
    db.exec('ROLLBACK');
  }
}
