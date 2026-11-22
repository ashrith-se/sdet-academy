const base = process.env.PRACTICE_URL;

export async function whoAmI(email, password) {
  const login = await fetch(`${base}/api/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!login.ok) return null;
  const { token } = await login.json();
  const me = await fetch(`${base}/api/me`, { headers: { authorization: `Bearer ${token}` } });
  if (!me.ok) return null;
  return (await me.json()).email;
}
