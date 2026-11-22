const base = process.env.PRACTICE_URL;

async function call(method, path, { token, body } = {}) {
  const headers = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* not JSON */ }
  return { status: res.status, json };
}

export async function probe() {
  const login = await call('POST', '/api/login', { body: { email: 'user@example.test', password: 'Password123!' } });
  const token = login.json?.token;
  return {
    health: (await call('GET', '/health')).status,
    products: (await call('GET', '/api/products')).status,
    oneProduct: (await call('GET', '/api/products/3')).status,
    missingProduct: (await call('GET', '/api/products/9999')).status,
    noSuchRoute: (await call('GET', '/api/does-not-exist')).status,
    meWithoutToken: (await call('GET', '/api/me')).status,
    loginWrong: (await call('POST', '/api/login', { body: { email: 'user@example.test', password: 'wrong' } })).status,
    loginRight: login.status,
    addBadQuantity: (await call('POST', '/api/cart', { token, body: { productId: 1, qty: 0 } })).status,
    addGood: (await call('POST', '/api/cart', { token, body: { productId: 1, qty: 2 } })).status,
  };
}
