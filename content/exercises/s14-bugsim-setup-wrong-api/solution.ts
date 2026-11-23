const json = { 'content-type': 'application/json' };

// Logs in, adds product 1 once, and returns the status and the cart count.
export async function addToCart(base: string): Promise<{ status: number; count: number }> {
  const login = await fetch(`${base}/api/login`, { method: 'POST', headers: json, body: JSON.stringify({ email: 'user@example.test', password: 'Password123!' }) });
  const { token } = (await login.json()) as { token: string };

  const res = await fetch(`${base}/api/cart`, {
    method: 'POST',
    headers: { ...json, authorization: `Bearer ${token}` },
    body: JSON.stringify({ productId: 1, qty: 1 }),
  });

  const body = (await res.json().catch(() => ({}))) as { count?: number };
  return { status: res.status, count: body.count ?? -1 };
}
