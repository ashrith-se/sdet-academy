const user = { email: 'user@example.test', password: 'Password123!' };

// Logs in, adds ONE of product 1 to the cart, and returns the cart count.
export async function cartCountAfterAdd(base: string): Promise<number> {
  const login = await fetch(`${base}/api/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(user),
  });
  const { token } = (await login.json()) as { token: string };

  // 👉 YOUR TURN: this call is missing one word. Without it the code does not wait for the answer.
  const add = fetch(`${base}/api/cart`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify({ productId: 1, qty: 1 }),
  });
  const cart = (await add.json()) as { count: number };
  return cart.count;
}
