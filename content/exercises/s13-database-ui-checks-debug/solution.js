// Debug mission: remove all test data.
export function cleanAll(db) {
  db.exec('DELETE FROM orders');
  db.exec('DELETE FROM users');
}
