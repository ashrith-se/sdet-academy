// A test robot that creates a customer. It passes the first time and fails when you run it again.
const CRM = '/api/crm';

async function call(base: string, method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(`${base}${CRM}${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

export async function run(base: string) {
  const login = await call(base, 'POST', '/login', { email: 'sales@example.test', password: 'Crm12345!' });
  const token = login.body.token;
  let createStatus = 0;
  let totalInside = 0;
  try {
    const created = await call(base, 'POST', '/customers', { name: 'Rerun Test', email: 'rerun.test@example.test', status: 'lead', country: 'US' }, token);
    createStatus = created.status;
    const list = await call(base, 'GET', '/customers', undefined, token);
    totalInside = list.body.total;
  } finally {
    // 👉 YOUR TURN: the robot must remove the data it made. The CRM has a cleanup route for that.
    await call(base, 'POST', '/cleanup', undefined, token);
  }
  return { createStatus, totalInside };
}
