// session.js - log in with fetch, then prove the session cookie works.
// The server answers /api/login with a header like:
//   Set-Cookie: session=abc123; Path=/; HttpOnly; SameSite=Lax
// A browser sends back only the first part, "session=abc123", in a header called Cookie.

export async function loginAndAskMe(baseUrl, email, password) {
  const login = await fetch(`${baseUrl}/api/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  // The server can send several Set-Cookie headers, so fetch gives a list.
  const setCookie = login.headers.getSetCookie()[0];
  const cookiePair = setCookie.split(';')[0]; // for example "session=abc123"
  const httpOnly = /;\s*HttpOnly/i.test(setCookie);

  // 👉 YOUR TURN: send the cookie back. Replace TODO with the header name: Cookie
  const me = await fetch(`${baseUrl}/api/me`, { headers: { Cookie: cookiePair } });

  const body = await me.json();
  return { status: me.status, email: body.email, role: body.role, httpOnly };
}
