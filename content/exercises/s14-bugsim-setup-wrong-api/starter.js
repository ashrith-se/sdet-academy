const json = { 'content-type': 'application/json' };
// Logs in, adds product 1 once, and returns the status and the cart count.
export async function addToCart(base) {
  const login = await fetch(`${base}/api/login`, { method: 'POST', headers: json, body: JSON.stringify({ email: 'user@example.test', password: 'Password123!' }) });
  const { token } = (await login.json());
  // 👉 YOUR TURN: fix the address and the two names in the body.
  const res = await fetch(`${base}/api/carts`, {
    method: 'POST',
    headers: { ...json, authorization: `Bearer ${token}` },
    body: JSON.stringify({ id: 1, quantity: 1 }),
  });
  const body = (await res.json().catch(() => ({})));
  return { status: res.status, count: body.count ?? -1 };
}
