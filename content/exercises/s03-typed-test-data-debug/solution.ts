export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

const defaults: User = { id: 1, name: 'Mina Test', email: 'mina@example.test', role: 'user' };

export function makeUser(overrides: Partial<User> = {}): User {
  return { ...defaults, ...overrides };
}
