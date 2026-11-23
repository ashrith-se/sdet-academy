// Quick win: undo every change a test makes.
export function withRollback(db, work) {
  db.exec('BEGIN');
  try {
    work();
  }
  finally {
    // 👉 YOUR TURN: replace TODO with the command that undoes the changes.
    db.exec('TODO');
  }
}
