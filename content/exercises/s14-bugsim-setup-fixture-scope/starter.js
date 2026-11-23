// A tiny model of how Playwright treats fixture scope.
//   'test'   = run setup again before EVERY test.
//   'worker' = run setup ONCE and share the result with all tests.
function makeFixture(scope, setup) {
  let shared;
  return {
    get() {
      if (scope === 'worker') {
        shared ??= setup();
        return shared;
      }
      return setup();
    },
  };
}
const json = { 'content-type': 'application/json' };
// Setup: log in. Every new login has its own empty cart.
async function newSession(base) {
  const res = await fetch(`${base}/api/login`, { method: 'POST', headers: json, body: JSON.stringify({ email: 'user@example.test', password: 'Password123!' }) });
  const body = (await res.json());
  return body.token;
}
// 👉 YOUR TURN: which scope gives every test its own fresh session?
export const sessionScope = 'worker';
// Two tests. Each one adds ONE item and reads the cart count.
export async function runTwoTests(base) {
  const session = makeFixture(sessionScope, () => newSession(base));
  const counts = [];
  for (let i = 0; i < 2; i++) {
    const token = await session.get();
    await fetch(`${base}/api/cart`, { method: 'POST', headers: { ...json, authorization: `Bearer ${token}` }, body: JSON.stringify({ productId: 1, qty: 1 }) });
    const cart = await fetch(`${base}/api/cart`, { headers: { authorization: `Bearer ${token}` } });
    counts.push((await cart.json()).count);
  }
  return counts;
}
