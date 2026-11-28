// Milestone 3: search, filters and pages in the customer list. Made-up customers only.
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
  const login = await call(base, 'POST', '/login', { email: 'viewer@example.test', password: 'Crm12345!' });
  const token = login.body.token;
  const list = (query: string) => call(base, 'GET', `/customers${query}`, undefined, token);

  const all = await list('');
  const lower = await list('?q=ava');
  const upper = await list('?q=AVA');
  const gb = await list('?country=GB');
  const lead = await list('?status=lead&country=US');
  const last = await list('?page=4');
  const beyond = await list('?page=5');
  const tooBig = await list('?pageSize=51');
  return {
    total: all.body.total,
    firstPageCount: all.body.items.length,
    firstId: all.body.items[0].id,
    searchLower: lower.body.total,
    searchUpper: upper.body.total,
    gbTotal: gb.body.total,
    onlyGb: gb.body.items.every((c: { country: string }) => c.country === 'GB'),
    leadInUs: lead.body.total,
    lastPageCount: last.body.items.length,
    beyondLastCount: beyond.body.items.length,
    beyondLastTotal: beyond.body.total,
    pageSizeTooBig: tooBig.status,
  };
}

// 👉 YOUR TURN: write what a healthy CRM must answer. Replace each placeholder.
export const expected = {
  total: 35, // customers in the seed data
  firstId: 1, // the id of the first customer on page 1 (sorted by id)
  searchUpper: 4, // the search text AVA in capital letters (ava finds 4)
  gbTotal: 7, // customers with country GB
  lastPageCount: 5, // customers on page 4 (35 customers, 10 per page)
  beyondLastCount: 0, // customers on page 5, which does not exist
  pageSizeTooBig: 400, // the status for pageSize=51
};
