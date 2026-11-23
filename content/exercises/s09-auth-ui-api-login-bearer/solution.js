// me.js - ask the server "who am I?" with a token.
// A token is a long text the server gave you at login. Send it in the Authorization header.

export async function getMe(baseUrl, token) {
  // 👉 YOUR TURN: the server wants the word Bearer, a space, then the token.
  const res = await fetch(`${baseUrl}/api/me`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`The server said ${res.status}`);
  return res.json(); // { email, role }
}
