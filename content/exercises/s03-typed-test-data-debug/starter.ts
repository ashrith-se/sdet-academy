export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

const defaults: User = { id: 1, name: 'Mina Test', email: 'mina@example.test', role: 'user' };

// Symptom: after one test makes an admin, EVERY later test gets an admin too.
export function makeUser(overrides: Partial<User> = {}): User {
  // 👉 YOUR TURN: this line changes the shared `defaults` object. Build a NEW object instead.
  return Object.assign(defaults, overrides);
}
