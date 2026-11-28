// Data cleanup: the insurance API has no delete route, so only a reset cleans up. Fake money only.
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
export async function observe(base: string) {
  const reset = () => fetch(`${base}/__reset`, { method: 'POST' });
  await reset();
  const login = async (email: string, password: string) => (await call(base, 'POST', '/login', { email, password })).body.token;
  const pat = await login('pat@example.test', 'Policy123!');
  const person = { fullName: 'Cleanup Person', dateOfBirth: '1990-04-15', email: 'cleanup.person@example.test', product: 'travel' };

  await call(base, 'POST', '/policies', person, pat);
  await call(base, 'POST', '/policies', person, pat);
  await call(base, 'POST', '/documents', { fileName: 'cleanup.pdf', sizeBytes: 100 }, pat);
  const dirty = await call(base, 'GET', '/policies', undefined, pat);
  const dirtyDocuments = await call(base, 'GET', '/documents', undefined, pat);
  const noDelete = await call(base, 'DELETE', '/policies/POL-3001', undefined, pat);

  await reset(); // the cleanup step

  const oldToken = await call(base, 'GET', '/policies', undefined, pat);
  const again = await login('pat@example.test', 'Policy123!');
  const clean = await call(base, 'GET', '/policies', undefined, again);
  const cleanDocuments = await call(base, 'GET', '/documents', undefined, again);
  const next = await call(base, 'POST', '/policies', person, again);
  return {
    policiesBeforeReset: dirty.body.items.length,
    documentsBeforeReset: dirtyDocuments.body.items.length,
    deleteRoute: noDelete.status === 404 || noDelete.status === 405,
    oldTokenAfterReset: oldToken.status,
    policiesAfterReset: clean.body.items.length,
    documentsAfterReset: cleanDocuments.body.items.length,
    nextPolicyIdAfterReset: next.body.id,
  };
}

// 👉 YOUR TURN: write what the app answers before and after the reset. Replace each placeholder.
// Pat starts with one policy (POL-1001) and one document (DOC-1001).
export const expected = {
  policiesBeforeReset: 3, // the seed policy plus two new ones
  documentsBeforeReset: 2, // the seed document plus one upload
  oldTokenAfterReset: 401, // the old token after the reset
  policiesAfterReset: 1, // Pat's policies after the reset
  documentsAfterReset: 1, // Pat's documents after the reset
  nextPolicyIdAfterReset: 'POL-3001', // the id of the first new policy after the reset
};
