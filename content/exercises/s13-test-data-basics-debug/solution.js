// Debug mission: test users that sometimes collide.
let counter = 0;
export function makeUser() {
  counter += 1;
  const id = `${Date.now()}-${counter}`;
  return { name: `Test User ${id}`, email: `user-${id}@example.test` };
}
