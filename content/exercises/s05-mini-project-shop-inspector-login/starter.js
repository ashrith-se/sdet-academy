// robot.js - the Shop Inspector test robot.
// Every check returns { name, passed, details }:
//   name    = which check this is
//   passed  = true only if the shop behaved correctly
//   details = one plain sentence a human can read ("what did the robot see?")

const GOOD_EMAIL = 'user@example.test';
const GOOD_PASSWORD = 'Password123!';

// Helper (already written for you): call the shop and give back { status, data }.
// It never throws on a 4xx/5xx answer; it DOES throw if the shop cannot be reached at all.
async function requestJson(baseUrl, path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

function describeError(e) {
  return e instanceof Error ? e.message : String(e);
}

// Mission 1: is the front door guarded properly?
export async function checkLogin(baseUrl) {
  const name = 'login';
  try {
    // TODO 1: POST /api/login with the GOOD email and password. Expect status 200 and a string `token` in the data.
    // TODO 2: POST /api/login with the good email and a WRONG password. Expect status 401.
    // TODO 3: return { name, passed: true, details: '...' } only when both expectations hold,
    //         otherwise return { name, passed: false, details: 'what you saw instead' } as soon as one fails.
    return { name, passed: false, details: 'TODO: not written yet' };
  } catch (e) {
    return { name, passed: false, details: `could not run the check: ${describeError(e)}` };
  }
}
