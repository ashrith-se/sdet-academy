// login.ts - log in to the practice app with the API (no browser needed).
// Synthetic accounts only. In real projects, passwords come from environment variables, never from code.

const PASSWORDS: Record<string, string> = {
  'user@example.test': 'Password123!',
  'admin@example.test': 'Admin123!', // 👉 YOUR TURN: the admin password is Admin123!
};

export async function apiLogin(baseUrl: string, email: string): Promise<string> {
  const res = await fetch(`${baseUrl}/api/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password: PASSWORDS[email] }),
  });
  if (!res.ok) throw new Error(`Login for ${email} failed with status ${res.status}`);
  const data = (await res.json()) as { token: string };
  return data.token; // a long text that proves who you are
}
