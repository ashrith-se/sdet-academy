// Mini boss: seed and read test data with parameterised queries.
export function seedUsers(db, users) {
  const insert = db.prepare('INSERT INTO users (name, email, role) VALUES (?, ?, ?)');
  for (const user of users) {
    insert.run(user.name, user.email, user.role);
  }
}
export function findUserByEmail(db, email) {
  const find = db.prepare('SELECT name, email, role FROM users WHERE email = ?');
  const row = find.get(email);
  return row ? { name: String(row.name), email: String(row.email), role: String(row.role) } : undefined;
}
