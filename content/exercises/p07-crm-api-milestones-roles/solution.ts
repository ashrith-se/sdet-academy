// Milestone 1: who may read, create and delete in the Mini CRM? Made-up customers only.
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
  const login = async (who: string, password = 'Crm12345!') =>
    call(base, 'POST', '/login', { email: `${who}@example.test`, password });
  const sales = (await login('sales')).body.token;
  const manager = (await login('manager')).body.token;
  const viewer = (await login('viewer')).body.token;
  const newCustomer = { name: 'Role Test', email: 'role.test@example.test', status: 'lead', country: 'US' };

  const wrong = await login('sales', 'not-the-password');
  const noLogin = await call(base, 'GET', '/customers');
  const viewerList = await call(base, 'GET', '/customers', undefined, viewer);
  const viewerCreate = await call(base, 'POST', '/customers', newCustomer, viewer);
  const salesCreate = await call(base, 'POST', '/customers', newCustomer, sales);
  const salesDelete = await call(base, 'DELETE', '/customers/3?confirm=true', undefined, sales);
  const noConfirm = await call(base, 'DELETE', '/customers/3', undefined, manager);
  const stillThere = await call(base, 'GET', '/customers/3', undefined, manager);
  const managerDelete = await call(base, 'DELETE', '/customers/3?confirm=true', undefined, manager);
  const afterDelete = await call(base, 'GET', '/customers/3', undefined, manager);
  return {
    wrongLogin: wrong.status,
    noLogin: noLogin.status,
    viewerList: viewerList.status,
    viewerCreate: viewerCreate.status,
    salesCreate: salesCreate.status,
    salesDelete: salesDelete.status,
    deleteWithoutConfirmCode: noConfirm.body.code,
    deleteWithoutConfirm: noConfirm.status,
    customerStillThere: stillThere.status,
    managerDelete: managerDelete.status,
    afterDelete: afterDelete.status,
  };
}

// 👉 YOUR TURN: write what a healthy CRM must answer. Replace each 0.
export const expected = {
  wrongLogin: 401, // login with a wrong password
  noLogin: 401, // the customer list with no login
  viewerCreate: 403, // a viewer tries to create a customer
  salesDelete: 403, // a sales person tries to delete, even with confirm=true
  deleteWithoutConfirm: 400, // a manager deletes without confirm=true
  managerDelete: 204, // a manager deletes with confirm=true (success with no body)
  afterDelete: 404, // reading the deleted customer
};
