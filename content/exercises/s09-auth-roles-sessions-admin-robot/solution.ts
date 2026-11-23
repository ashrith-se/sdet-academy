// admin-check.ts - a test robot for role-based access.
// Question: "is the admin list closed to everyone except admins?"
// The robot returns { passed, details }.

async function login(baseUrl: string, email: string, password: string): Promise<string> {
  const res = await fetch(`${baseUrl}/api/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return ((await res.json()) as { token: string }).token;
}

async function adminList(baseUrl: string, token: string | undefined): Promise<Response> {
  const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
  return fetch(`${baseUrl}/api/admin/users`, { headers });
}

export async function adminListIsGuarded(baseUrl: string): Promise<{ passed: boolean; details: string }> {
  try {
    const userToken = await login(baseUrl, 'user@example.test', 'Password123!');
    const adminToken = await login(baseUrl, 'admin@example.test', 'Admin123!');

    const asAdmin = await adminList(baseUrl, adminToken);
    if (asAdmin.status !== 200) {
      return { passed: false, details: `the admin should get status 200, but got ${asAdmin.status}` };
    }

    // 👉 YOUR TURN: two answers. Replace the two zeros with status numbers.
    // A signed-in user who is NOT an admin is "known but not allowed".
    // A request with no login at all is "not known".
    const EXPECTED_FOR_USER = 403;
    const EXPECTED_FOR_NOBODY = 401;

    const asUser = await adminList(baseUrl, userToken);
    if (asUser.status !== EXPECTED_FOR_USER) {
      return { passed: false, details: `a normal user should get status ${EXPECTED_FOR_USER}, but got ${asUser.status}` };
    }
    const asNobody = await adminList(baseUrl, undefined);
    if (asNobody.status !== EXPECTED_FOR_NOBODY) {
      return { passed: false, details: `a visitor without login should get status ${EXPECTED_FOR_NOBODY}, but got ${asNobody.status}` };
    }
    return { passed: true, details: 'admin 200, normal user refused, visitor refused' };
  } catch (e) {
    return { passed: false, details: `could not run the check: ${e instanceof Error ? e.message : String(e)}` };
  }
}
