// auth-methods.js - try four ways to prove who you are. Only synthetic demo values are used.

// 👉 YOUR TURN: the demo API key is academy-demo-key.
const API_KEY = 'academy-demo-key';

export async function tryAuthMethods(baseUrl : string) : Promise<Record<string, number>> {
  const status = async (path : string, headers : Record<string, string> = {}) =>
    (await fetch(`${baseUrl}/api/v1${path}`, { headers })).status;

  // Bearer token: log in once, then send the token in the Authorization header.
  const login = await fetch(`${baseUrl}/api/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'user@example.test', password: 'Password123!' }),
  });
  const { token } = await login.json();
  const bearer = { Authorization: `Bearer ${token}` };

  // Basic auth: "demo:demo-pass" turned into base64 text.
  const basic = { Authorization: `Basic ${btoa('demo:demo-pass')}` };

  const result : Record<string, number> = {
    apiKey: await status('/auth-demo/api-key', { 'X-API-Key': API_KEY }),
    wrongApiKey: await status('/auth-demo/api-key', { 'X-API-Key': 'not-the-key' }),
    basic: await status('/auth-demo/basic', basic),
    noLogin: await status('/tickets'),
    token: await status('/tickets', bearer),
  };

  // Log out. The token must stop working.
  await fetch(`${baseUrl}/api/logout`, { method: 'POST', headers: bearer });
  result.tokenAfterLogout = await status('/tickets', bearer);
  return result;
}
