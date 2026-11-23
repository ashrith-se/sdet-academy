// me.ts - ask the server "who am I?" with a token.
// A token is a long text the server gave you at login. Send it in the Authorization header.

export async function getMe(baseUrl: string, token: string): Promise<{ email: string; role: string }> {
  // 👉 YOUR TURN: the server wants the word Bearer, a space, then the token.
  const res = await fetch(`${baseUrl}/api/me`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`The server said ${res.status}`);
  return (await res.json()) as { email: string; role: string };
}
