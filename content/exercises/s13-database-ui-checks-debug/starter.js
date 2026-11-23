// Debug mission: remove all test data.
export function cleanAll(db) {
  // 👉 YOUR TURN: one of these two lines is in the wrong place.
  db.exec('DELETE FROM users');
  db.exec('DELETE FROM orders');
}
