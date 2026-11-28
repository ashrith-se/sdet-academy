// Milestone 2: a transfer has two steps. Create it, then confirm it. Fake money only.
const BANK = '/api/bank';

async function call(base: string, method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(`${base}${BANK}${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

// This function sends the real requests. Do not change it. Amounts are whole cents: 5000 cents is $50.00.
export async function observe(base: string) {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const login = await call(base, 'POST', '/login', { email: 'cust@example.test', password: 'Bank123!' });
  const token = login.body.token;

  const added = await call(base, 'POST', '/beneficiaries', { name: 'Pat Pal', accountNumber: 'ACC-3333' }, token);
  const again = await call(base, 'POST', '/beneficiaries', { name: 'Pat Pal', accountNumber: 'ACC-3333' }, token);
  const stranger = await call(base, 'POST', '/transfers', { fromAccountId: 'ACC-1001', toAccount: 'ACC-4444', amountCents: 100 }, token);

  const created = await call(base, 'POST', '/transfers', { fromAccountId: 'ACC-1001', toAccount: 'ACC-1002', amountCents: 5000 }, token);
  const afterCreate = await call(base, 'GET', '/accounts/ACC-1001', undefined, token);
  const confirmed = await call(base, 'POST', `/transfers/${created.body.id}/confirm`, {}, token);
  const sender = await call(base, 'GET', '/accounts/ACC-1001', undefined, token);
  const receiver = await call(base, 'GET', '/accounts/ACC-1002', undefined, token);
  const second = await call(base, 'POST', `/transfers/${created.body.id}/confirm`, {}, token);
  return {
    addBeneficiary: added.status,
    duplicateBeneficiary: again.status,
    unknownReceiver: stranger.status,
    createdStatus: created.body.status,
    balanceAfterCreate: afterCreate.body.balanceCents,
    confirmStatus: confirmed.status,
    balanceAfterConfirm: sender.body.balanceCents,
    receiverBalance: receiver.body.balanceCents,
    confirmAgain: second.status,
  };
}

// 👉 YOUR TURN: write what a healthy bank must answer. Replace each placeholder.
// Start balances: ACC-1001 has 800000 cents ($8,000.00). ACC-1002 has 1500000 cents ($15,000.00).
export const expected = {
  unknownReceiver: 422, // a transfer to an account that is not yours and not a beneficiary
  createdStatus: 'pending', // the status right after the transfer is created
  balanceAfterCreate: 800000, // the sender balance after create, before confirm
  balanceAfterConfirm: 795000, // the sender balance after confirm
  receiverBalance: 1505000, // the balance of ACC-1002 after confirm
  confirmAgain: 409, // confirming the same transfer a second time
};
