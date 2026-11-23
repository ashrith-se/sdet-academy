// Quick win: undo every change a test makes.
import type { DatabaseSync } from 'node:sqlite';

export function withRollback(db: DatabaseSync, work: () => void): void {
  db.exec('BEGIN');
  try {
    work();
  } finally {
    // 👉 YOUR TURN: replace TODO with the command that undoes the changes.
    db.exec('TODO');
  }
}
