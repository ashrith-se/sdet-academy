// Debug mission: test users that sometimes collide.
export interface User {
  name: string;
  email: string;
}

let counter = 0;

export function makeUser(): User {
  counter += 1;
  const id = `${Date.now()}-${counter}`;
  return { name: `Test User ${id}`, email: `user-${id}@example.test` };
}
