// Debug mission: test users that sometimes collide.
export interface User {
  name: string;
  email: string;
}

// 👉 YOUR TURN: the time alone is not unique. Add something that changes on every call.
export function makeUser(): User {
  const id = Date.now();
  return { name: `Test User ${id}`, email: `user-${id}@example.test` };
}
