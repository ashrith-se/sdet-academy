// logout-check.js - a test robot that checks: "after logout, the old session is really dead".
// The robot returns { passed, details }.

async function postJson(baseUrl, path, body, token) {
  const headers = { 'content-type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(`${baseUrl}${path}`, { method: 'POST', headers, body: JSON.stringify(body ?? {}) });
}

export async function logoutEndsSession(baseUrl) {
  try {
    const login = await postJson(baseUrl, '/api/login', { email: 'user@example.test', password: 'Password123!' });
    const { token } = await login.json();

    const out = await postJson(baseUrl, '/api/logout', {}, token);

    // Ask the server who we are, using the OLD token, after logout.
    const after = await fetch(`${baseUrl}/api/me`, { headers: { Authorization: `Bearer ${token}` } });

    // 👉 YOUR TURN: this robot is always green, even when logout is broken. It ignores `after`.
    // After a real logout the old token must be refused. Make `passed` also need: after.status === 401
    const passed = out.ok && after.status === 401;

    return { passed, details: `logout answered ${out.status}; the old token then got status ${after.status} (401 is correct)` };
  } catch (e) {
    return { passed: false, details: `could not run the check: ${e instanceof Error ? e.message : String(e)}` };
  }
}
