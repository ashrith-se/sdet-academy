import { test, expect } from '@playwright/test';

// who: nobody (no login), user, or admin. expected: the status code the API must answer.
// 👉 YOUR TURN: replace each 0 with the right status code. The filled rows show the pattern.
const matrix = [
  { who: 'nobody', method: 'GET', path: '/api/v1/tickets/1001', expected: 401 },
  { who: 'nobody', method: 'PATCH', path: '/api/v1/tickets/1001', expected: 401 },
  { who: 'nobody', method: 'DELETE', path: '/api/v1/tickets/1001', expected: 401 },
  { who: 'user', method: 'GET', path: '/api/v1/tickets/1001', expected: 200 },
  { who: 'user', method: 'GET', path: '/api/v1/tickets/2001', expected: 403 },
  { who: 'user', method: 'PATCH', path: '/api/v1/tickets/2001', expected: 403 },
  { who: 'user', method: 'DELETE', path: '/api/v1/tickets/2003', expected: 403 },
  { who: 'admin', method: 'GET', path: '/api/v1/tickets/1001', expected: 200 },
  { who: 'admin', method: 'PATCH', path: '/api/v1/tickets/2001', expected: 200 },
];

const accounts : Record<string, { email: string; password: string }> = {
  user: { email: 'user@example.test', password: 'Password123!' },
  admin: { email: 'admin@example.test', password: 'Admin123!' },
};

for (const c of matrix) {
  test(`${c.who} ${c.method} ${c.path} gives ${c.expected}`, async ({ request, playwright }) => {
    await request.post('/__reset');

    // Use the same settings as the project, including the planted-bug header when the runner sets one.
    const { baseURL, extraHTTPHeaders } = test.info().project.use;
    const api = await playwright.request.newContext({ baseURL, extraHTTPHeaders });
    try {
      const account = accounts[c.who];
      if (account) await api.post('/api/login', { data: account }); // this context now holds the session cookie

      const res = await api.fetch(c.path, {
        method: c.method,
        data: c.method === 'PATCH' ? { priority: 'medium' } : undefined,
      });
      expect(res.status()).toBe(c.expected);
    } finally {
      await api.dispose();
    }
  });
}
