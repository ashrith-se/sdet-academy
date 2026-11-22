const base = process.env.PRACTICE_URL;

async function send(method, path, { token, body } = {}) {
  const headers = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, json };
}

export async function checkout({ email, password, items }) {
  const login = await send('POST', '/api/login', { body: { email, password } });
  if (!login.ok) return { ok: false, error: login.json.error };
  const token = login.json.token;
  for (const item of items) {
    const added = await send('POST', '/api/cart', { token, body: { productId: item.productId, qty: item.qty } });
    if (!added.ok) return { ok: false, error: added.json.error };
  }
  const order = await send('POST', '/api/orders', { token });
  if (!order.ok) return { ok: false, error: order.json.error };
  return { ok: true, orderId: order.json.id, total: order.json.total, itemCount: items.reduce((n, i) => n + i.qty, 0) };
}
