// Final assessment: the rules of the Practice Insurance app. Fake money and made-up people only.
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
  await fetch(`${base}/__reset`, { method: 'POST' });
  const login = async (email: string, password: string) => (await call(base, 'POST', '/login', { email, password })).body.token;
  const pat = await login('pat@example.test', 'Policy123!');
  const adjuster = await login('adjuster@example.test', 'Adjust123!');
  const start = (dateOfBirth: string) =>
    call(base, 'POST', '/policies', { fullName: 'Final Person', dateOfBirth, email: 'final.person@example.test', product: 'home' }, pat);
  const move = (status: string, token: string) => call(base, 'PATCH', '/claims/CLM-1001/status', { status }, token);

  const exactly18 = await start('2008-03-02');
  const exactly71 = await start('1955-03-02');
  const olderPerson = await start('1966-01-01');
  const exe = await call(base, 'POST', '/documents', { fileName: 'setup.exe', sizeBytes: 100 }, pat);
  const big = await call(base, 'POST', '/documents', { fileName: 'big.png', sizeBytes: 102401 }, pat);
  const over = await call(base, 'POST', '/claims', { policyId: 'POL-1001', type: 'theft', amountCents: 5000001, description: 'Someone took the bicycle' }, pat);
  const unknownDocument = await call(base, 'POST', '/claims', { policyId: 'POL-1001', type: 'theft', amountCents: 1000, description: 'Someone took the bicycle', documentId: 'DOC-9999' }, pat);

  const myClaims = await call(base, 'GET', '/claims', undefined, pat);
  const otherClaim = await call(base, 'GET', '/claims/CLM-2001', undefined, pat);
  const customerMove = await move('in-review', pat);
  const skip = await move('approved', adjuster);
  await move('in-review', adjuster);
  await move('approved', adjuster);
  const afterFinal = await move('rejected', adjuster);
  const audit = await call(base, 'GET', '/audit?pageSize=50', undefined, adjuster);
  const customerAudit = await call(base, 'GET', '/audit', undefined, pat);
  const last = audit.body.items[audit.body.items.length - 1];
  return {
    exactly18: exactly18.status,
    exactly71: exactly71.status,
    premiumFrom50: olderPerson.body.premiumCents,
    exeCode: exe.body.code,
    bigCode: big.body.code,
    overCoverCode: over.body.code,
    unknownDocument: unknownDocument.status,
    myClaimIds: myClaims.body.items.map((c: { id: string }) => c.id),
    otherCustomerClaim: otherClaim.status,
    customerMove: customerMove.status,
    skipReview: skip.status,
    moveAfterFinal: afterFinal.status,
    lastAuditAction: last.action,
    lastAuditActor: last.actor,
    customerAudit: customerAudit.status,
  };
}

// 👉 YOUR TURN: write what a healthy insurance app must answer. Use only the rules of the lesson.
export const expected = {
  exactly18: 201, // born 2008-03-02 (today is 2026-03-02)
  exactly71: 422, // born 1955-03-02
  premiumFrom50: 15000, // a home policy for someone born 1966-01-01
  exeCode: 'UNSUPPORTED_FILE_TYPE', // the error code for setup.exe
  bigCode: 'FILE_TOO_LARGE', // the error code for 102401 bytes
  overCoverCode: 'CLAIM_OVER_COVER', // the error code for a claim of 5000001 on a policy that covers 5000000
  unknownDocument: 422, // a claim that links to a document that does not exist
  myClaimIds: ['CLM-1001'], // the claims that Pat can list (Pat made none new that worked)
  otherCustomerClaim: 403, // Pat reads claim CLM-2001, which belongs to Lee
  customerMove: 403, // Pat tries to change the status of CLM-1001
  skipReview: 409, // the adjuster tries submitted -> approved
  moveAfterFinal: 409, // the adjuster tries approved -> rejected
  lastAuditActor: 'adjuster@example.test', // who is named in the last audit entry
  customerAudit: 403, // Pat reads the audit log
};
