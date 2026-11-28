// Milestone 2: create and edit customers, and check the rules for the fields. Made-up customers only.
const CRM = '/api/crm';

async function call(base: string, method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(`${base}${CRM}${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null, location: res.headers.get('location') };
}

// This function sends the real requests. Do not change it.
export async function observe(base: string) {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const login = await call(base, 'POST', '/login', { email: 'sales@example.test', password: 'Crm12345!' });
  const token = login.body.token;
  const good = { name: 'Dup Test', email: 'dup.test@example.test', status: 'lead', country: 'US' };

  const created = await call(base, 'POST', '/customers', good, token);
  const twice = await call(base, 'POST', '/customers', good, token);
  const upper = await call(base, 'POST', '/customers', { ...good, email: 'DUP.TEST@example.test' }, token);
  const badPhone = await call(base, 'POST', '/customers', { ...good, email: 'phone.test@example.test', phone: 'abc' }, token);
  const empty = await call(base, 'POST', '/customers', { name: '', email: 'nope', status: 'lead', country: 'US' }, token);
  const renamed = await call(base, 'PUT', `/customers/${created.body.id}`, { ...good, name: 'Dup Renamed' }, token);
  const stolen = await call(base, 'PUT', `/customers/${created.body.id}`, { ...good, email: 'ava.alder1@example.test' }, token);
  return {
    createdStatus: created.status,
    createdId: created.body.id,
    createdIsTestData: created.body.testData,
    createdLocation: created.location,
    duplicateEmail: twice.status,
    duplicateEmailOtherCase: upper.status,
    badPhone: badPhone.status,
    badPhoneField: Object.keys(badPhone.body.fields ?? {}).join(','),
    emptyFields: Object.keys(empty.body.fields ?? {}).join(','),
    renamed: renamed.body.name,
    emailOfAnotherCustomer: stolen.status,
  };
}

// 👉 YOUR TURN: write what a healthy CRM must answer. Replace each placeholder.
export const expected = {
  createdStatus: 201, // a good new customer
  createdId: 36, // the seed has ids 1 to 35, so the first new id is...
  duplicateEmail: 409, // the same email again
  duplicateEmailOtherCase: 409, // the same email in capital letters
  badPhone: 422, // the phone text "abc"
  emptyFields: 'name,email', // the fields named in the error when the name is empty and the email is "nope"
  emailOfAnotherCustomer: 409, // an edit that uses the email of customer 1
};
