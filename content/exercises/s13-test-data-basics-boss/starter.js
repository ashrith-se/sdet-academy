// Mini boss: a data factory with overrides.
let counter = 0;
export function makeUser(overrides = {}) {
  counter += 1;
  const base = {
    name: `Test User ${counter}`,
    email: `test-user-${counter}@example.test`,
    country: 'NL',
    plan: 'free',
    newsletter: false,
    terms: true,
  };
  // 👉 YOUR TURN: return the base user, but let overrides replace any field.
  return base;
}
// Already finished: it needs your overrides to work.
export function makeBadEmailUser() {
  return makeUser({ email: 'not-an-email' });
}
export async function signUp(baseUrl, user) {
  const res = await fetch(`${baseUrl}/api/signup`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(user),
  });
  return { status: res.status, body: (await res.json()) };
}
