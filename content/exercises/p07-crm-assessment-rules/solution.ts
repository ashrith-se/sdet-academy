// Final assessment: the rules of the Mini CRM. Made-up customers only.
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
  const edit = { name: 'Ava Alder Edited', email: 'ava.alder1@example.test', status: 'active', country: 'US' };

  const pageTwo = await call(base, 'GET', '/customers?page=2&pageSize=5', undefined, viewer);
  const activeInGb = await call(base, 'GET', '/customers?status=active&country=GB', undefined, viewer);
  const badSort = await call(base, 'GET', '/customers?sort=password', undefined, viewer);
  const viewerEdit = await call(base, 'PUT', '/customers/1', edit, viewer);
  const salesEdit = await call(base, 'PUT', '/customers/1', edit, sales);
  const afterEdit = await call(base, 'GET', '/customers/1', undefined, viewer);
  const missingEdit = await call(base, 'PUT', '/customers/999', edit, sales);
  const salesDelete = await call(base, 'DELETE', '/customers/2?confirm=true', undefined, sales);
  const noConfirm = await call(base, 'DELETE', '/customers/2', undefined, manager);
  const stillThere = await call(base, 'GET', '/customers/2', undefined, viewer);
  const first = { name: 'Case Test', email: 'case.test@example.test', status: 'lead', country: 'US' };
  await call(base, 'POST', '/customers', first, sales);
  const sameEmail = await call(base, 'POST', '/customers', { ...first, email: 'CASE.Test@example.test' }, sales);
  const longName = await call(base, 'POST', '/customers', { ...first, email: 'long.test@example.test', name: 'N'.repeat(81) }, sales);
  return {
    pageTwoFirstId: pageTwo.body.items[0].id,
    activeInGb: activeInGb.body.total,
    badSort: badSort.status,
    viewerEdit: viewerEdit.status,
    salesEdit: salesEdit.status,
    phoneAfterEdit: afterEdit.body.phone,
    missingEdit: missingEdit.status,
    salesDelete: salesDelete.status,
    deleteWithoutConfirm: noConfirm.status,
    customerStillThere: stillThere.status,
    sameEmailOtherCase: sameEmail.status,
    longName: longName.status,
  };
}

// 👉 YOUR TURN: write what a healthy CRM must answer. Use only the rules of the lesson.
// Hint for the editing rule: PUT replaces the whole customer, and this edit sends no phone.
export const expected = {
  pageTwoFirstId: 6, // page=2 with pageSize=5: the id of the first customer
  activeInGb: 2, // customers that are active AND live in GB
  badSort: 400, // sort=password is not a column you may sort by
  viewerEdit: 403, // a viewer edits customer 1
  salesEdit: 200, // a sales person edits customer 1
  phoneAfterEdit: '', // the phone of customer 1 after that edit (see the hint above)
  missingEdit: 404, // an edit of customer 999
  salesDelete: 403, // a sales person deletes customer 2 with confirm=true
  deleteWithoutConfirm: 400, // a manager deletes customer 2 without confirm=true
  customerStillThere: 200, // reading customer 2 after the refused deletes
  sameEmailOtherCase: 409, // an email that exists, written with other letter case
};
