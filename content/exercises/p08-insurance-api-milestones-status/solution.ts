// Milestone 3: the status of a claim, and the history that records every change. Fake money only.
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
  const move = (status: string, token: string, note?: string) =>
    call(base, 'PATCH', '/claims/CLM-1001/status', { status, note }, token);

  const skip = await move('approved', adjuster);
  const byCustomer = await move('in-review', pat);
  const review = await move('in-review', adjuster, 'Checking the photos');
  const approve = await move('approved', adjuster, 'Photos look right');
  const afterFinal = await move('rejected', adjuster);
  const history = await call(base, 'GET', '/claims/CLM-1001/history', undefined, pat);
  const audit = await call(base, 'GET', '/audit?pageSize=50', undefined, adjuster);
  const customerAudit = await call(base, 'GET', '/audit', undefined, pat);
  const rows = history.body.items;
  return {
    skipReview: skip.status,
    skipCode: skip.body.code,
    skipAllowed: skip.body.allowed,
    customerChange: byCustomer.status,
    firstMove: review.status,
    secondMove: approve.status,
    finalStatus: approve.body.status,
    moveAfterFinal: afterFinal.status,
    historyRows: rows.length,
    lastChange: `${rows[rows.length - 1].from} to ${rows[rows.length - 1].to}`,
    lastActor: rows[rows.length - 1].actor,
    lastNote: rows[rows.length - 1].note,
    auditLastActor: audit.body.items[audit.body.items.length - 1].actor,
    customerAudit: customerAudit.status,
  };
}

// 👉 YOUR TURN: write what a healthy insurance app must answer. Replace each placeholder.
// Flow: submitted -> in-review -> approved or rejected. Approved and rejected are final. Only the adjuster changes the status.
export const expected = {
  skipReview: 409, // the adjuster tries submitted -> approved at once
  customerChange: 403, // the customer tries to change the status
  firstMove: 200, // the adjuster moves submitted -> in-review
  finalStatus: 'approved', // the status after the second move
  moveAfterFinal: 409, // approved -> rejected
  lastActor: 'adjuster@example.test', // who is named in the last history row
  customerAudit: 403, // the customer reads the audit log
};
