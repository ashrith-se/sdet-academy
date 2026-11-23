const json = { 'content-type': 'application/json' };

async function login(base: string): Promise<string> {
  const res = await fetch(`${base}/api/login`, { method: 'POST', headers: json, body: JSON.stringify({ email: 'user@example.test', password: 'Password123!' }) });
  return ((await res.json()) as { token: string }).token;
}

async function addOne(base: string, token: string): Promise<void> {
  await fetch(`${base}/api/cart`, { method: 'POST', headers: { ...json, authorization: `Bearer ${token}` }, body: JSON.stringify({ productId: 1, qty: 1 }) });
}

async function readCount(base: string, token: string): Promise<number> {
  const res = await fetch(`${base}/api/cart`, { headers: { authorization: `Bearer ${token}` } });
  return ((await res.json()) as { count: number }).count;
}

// Two workers run at the same time. Each adds ONE item, then reads its cart count.
export async function runInParallel(base: string): Promise<number[]> {
  // 👉 YOUR TURN: both workers get the same login here. Give each worker its own login.
  const sharedToken = await login(base);
  const tokens = [sharedToken, sharedToken];

  await Promise.all(tokens.map((token) => addOne(base, token)));
  return Promise.all(tokens.map((token) => readCount(base, token)));
}
