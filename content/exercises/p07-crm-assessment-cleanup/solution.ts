// Data cleanup: what the CRM cleanup removes, and what only a reset restores. Made-up customers only.
const CRM = '/api/crm';

async function call(base: string, method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(`${base}${CRM}${path}`, {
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
  const login = async (who: string) => (await call(base, 'POST', '/login', { email: `${who}@example.test`, password: 'Crm12345!' })).body.token;
  const sales = await login('sales');
  const manager = await login('manager');
  const viewer = await login('viewer');
  const total = async () => (await call(base, 'GET', '/customers', undefined, viewer)).body.total;
  const make = (n: number) => call(base, 'POST', '/customers', { name: `Cleanup ${n}`, email: `cleanup.${n}@example.test`, status: 'lead', country: 'US' }, sales);

  await make(1);
  await make(2);
  await call(base, 'DELETE', '/customers/3?confirm=true', undefined, manager);
  const before = await total();

  const viewerCleanup = await call(base, 'POST', '/cleanup', undefined, viewer);
  const cleanup = await call(base, 'POST', '/cleanup', undefined, sales);
  const afterCleanup = await total();
  const customer3 = await call(base, 'GET', '/customers/3', undefined, viewer);

  await fetch(`${base}/__reset`, { method: 'POST' });
  const again = await login('viewer');
  const afterReset = await call(base, 'GET', '/customers', undefined, again);
  const customer3Back = await call(base, 'GET', '/customers/3', undefined, again);
  return {
    totalBeforeCleanup: before,
    viewerCleanup: viewerCleanup.status,
    deletedByCleanup: cleanup.body.deleted,
    totalAfterCleanup: afterCleanup,
    seedCustomerAfterCleanup: customer3.status,
    totalAfterReset: afterReset.body.total,
    seedCustomerAfterReset: customer3Back.status,
  };
}

// 👉 YOUR TURN: write what the CRM answers. Replace each placeholder.
// Remember: two customers were created and one seed customer (id 3) was deleted.
export const expected = {
  totalBeforeCleanup: 36, // 35 seed customers + 2 new - 1 deleted
  viewerCleanup: 403, // a viewer tries the cleanup
  deletedByCleanup: 2, // how many customers the cleanup removes
  totalAfterCleanup: 34, // the list total after the cleanup
  seedCustomerAfterCleanup: 404, // customer 3 after the cleanup: is it back?
  totalAfterReset: 35, // the list total after POST /__reset
  seedCustomerAfterReset: 200, // customer 3 after the reset
};
