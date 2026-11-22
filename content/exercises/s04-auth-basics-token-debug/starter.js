// Debug mission: the server says 401 although we logged in.
const base = process.env.PRACTICE_URL;

export async function createSession(email, password) {
  const res = await fetch(`${base}/api/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  const token = data.access_token;
  return {
    isAuthenticated: () => res.ok,
    async me() {
      const r = await fetch(`${base}/api/me`, { headers: { authorization: `Bearer ${token}` } });
      const body = await r.json();
      return { status: r.status, email: body.email };
    },
  };
}
