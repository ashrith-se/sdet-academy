// Milestone 1: onboarding. Start a policy and check the age rule and the price. Fake money and made-up people only.
const INS = '/api/insurance';

async function call(base: string, method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(`${base}${INS}${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

// This function sends the real requests. Do not change it.
// "Today" in the practice app is fixed at 2026-03-02, so the ages never change.
export async function observe(base: string) {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const pat = (await call(base, 'POST', '/login', { email: 'pat@example.test', password: 'Policy123!' })).body.token;
  const adjuster = (await call(base, 'POST', '/login', { email: 'adjuster@example.test', password: 'Adjust123!' })).body.token;
  const start = (dateOfBirth: string, token = pat, product = 'home') =>
    call(base, 'POST', '/policies', { fullName: 'Test Person', dateOfBirth, email: 'test.person@example.test', product }, token);

  const age18 = await start('2008-03-02');
  const age17 = await start('2008-03-03');
  const age70 = await start('1955-03-03');
  const age71 = await start('1955-03-02');
  const young = await start('1996-01-01');
  const older = await start('1966-01-01');
  const asAdjuster = await start('1996-01-01', adjuster);
  const noName = await call(base, 'POST', '/policies', { fullName: '', dateOfBirth: 'x', email: 'bad', product: 'boat' }, pat);
  return {
    age18: age18.status,
    age17: age17.status,
    age17Field: Object.keys(age17.body.fields ?? {}).join(','),
    age70: age70.status,
    age71: age71.status,
    firstPolicyId: age18.body.id,
    firstPolicyStatus: age18.body.status,
    firstPolicyEnds: age18.body.endDate,
    premiumUnder50: young.body.premiumCents,
    premiumFrom50: older.body.premiumCents,
    adjusterStarts: asAdjuster.status,
    badFields: Object.keys(noName.body.fields ?? {}).join(','),
  };
}

// 👉 YOUR TURN: write what a healthy insurance app must answer. Replace each placeholder.
// The allowed age is 18 to 70, with both ends included. A home policy costs 12000 cents. People aged 50 or more pay 25 percent more.
export const expected = {
  age18: 201, // born 2008-03-02: exactly 18 years old
  age17: 422, // born 2008-03-03: one day too young
  age70: 201, // born 1955-03-03: exactly 70 years old
  age71: 422, // born 1955-03-02: one day too old
  premiumUnder50: 12000, // a home policy for someone born 1996-01-01
  premiumFrom50: 15000, // a home policy for someone born 1966-01-01
  adjusterStarts: 403, // an adjuster tries to start a policy
};
