// Mini boss: seed and read test data with parameterised queries.
import type { DatabaseSync } from 'node:sqlite';

export interface UserRow {
  name: string;
  email: string;
  role: string;
}

export function seedUsers(db: DatabaseSync, users: UserRow[]): void {
  // 👉 YOUR TURN: replace TODO with one ? for each value.
  const insert = db.prepare('INSERT INTO users (name, email, role) VALUES (TODO)');
  for (const user of users) {
    insert.run(user.name, user.email, user.role);
  }
}

export function findUserByEmail(db: DatabaseSync, email: string): UserRow | undefined {
  const find = db.prepare('SELECT name, email, role FROM users WHERE email = TODO');
  const row = find.get(email);
  return row ? { name: String(row.name), email: String(row.email), role: String(row.role) } : undefined;
}
