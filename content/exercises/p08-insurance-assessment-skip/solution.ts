// A test robot that approves a claim. It fails, and the insurance app is not broken. The test is wrong.
const INS = '/api/insurance';

async function call(base: string, method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(`${base}${INS}${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

// The robot is an adjuster. It wants claim CLM-1001 to end as approved.
export async function run(base: string) {
  const login = await call(base, 'POST', '/login', { email: 'adjuster@example.test', password: 'Adjust123!' });
  const token = login.body.token;

  // 👉 YOUR TURN: the robot sends these statuses one by one. Fix the list so each move is allowed.
  const steps: string[] = ['in-review', 'approved'];

  const statuses: number[] = [];
  for (const status of steps) {
    const res = await call(base, 'PATCH', '/claims/CLM-1001/status', { status, note: 'Robot check' }, token);
    statuses.push(res.status);
  }
  const claim = await call(base, 'GET', '/claims/CLM-1001', undefined, token);
  return { statuses, finalStatus: claim.body.status };
}
