// Quick win: undo every change a test makes.
export function withRollback(db, work) {
  db.exec('BEGIN');
  try {
    work();
  }
  finally {
    db.exec('ROLLBACK');
  }
}
