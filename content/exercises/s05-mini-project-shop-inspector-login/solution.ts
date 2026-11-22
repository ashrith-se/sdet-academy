// robot.ts - the Shop Inspector test robot (TypeScript).
// Every check returns a CheckResult: which check, did it pass, and one readable sentence of evidence.

export interface CheckResult {
  name: string;
  passed: boolean;
  details: string;
}

const GOOD_EMAIL = 'user@example.test';
const GOOD_PASSWORD = 'Password123!';

interface Reply {
  status: number;
  // The shop's JSON could be anything (or missing), so we keep it loose and check it before use.
  data: any;
}

// Helper (already written for you): call the shop and give back { status, data }.
// It never throws on a 4xx/5xx answer; it DOES throw if the shop cannot be reached at all.
async function requestJson(
  baseUrl: string,
  path: string,
  opts: { method?: string; body?: unknown; token?: string } = {},
): Promise<Reply> {
  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers['content-type'] = 'application/json';
  if (opts.token) headers.authorization = `Bearer ${opts.token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method: opts.method ?? 'GET',
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
  });
  const data: any = await res.json().catch(() => null);
  return { status: res.status, data };
}

function describeError(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

// Mission 1: is the front door guarded properly?
export async function checkLogin(baseUrl: string): Promise<CheckResult> {
  const name = 'login';
  try {
    const good = await requestJson(baseUrl, '/api/login', { method: 'POST', body: { email: GOOD_EMAIL, password: GOOD_PASSWORD } });
    if (good.status !== 200 || typeof good.data?.token !== 'string') {
      return { name, passed: false, details: `valid login should give 200 and a token, but got status ${good.status}` };
    }
    const bad = await requestJson(baseUrl, '/api/login', { method: 'POST', body: { email: GOOD_EMAIL, password: 'not-the-password' } });
    if (bad.status !== 401) {
      return { name, passed: false, details: `a wrong password should be rejected with 401, but got status ${bad.status}` };
    }
    return { name, passed: true, details: 'valid login accepted (200 + token) and wrong password rejected (401)' };
  } catch (e) {
    return { name, passed: false, details: `could not run the check: ${describeError(e)}` };
  }
}
