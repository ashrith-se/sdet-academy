import { test, expect } from '@playwright/test';
import http from 'node:http';
import { contextOptions } from './auth-options.ts';

// A tiny local server for this check only. It listens on 127.0.0.1 and closes when the test ends.
// Without the right Basic header it answers 401, which makes the browser ask for credentials.
function startLabServer() {
  const expected = 'Basic ' + Buffer.from('tester:open-sesame').toString('base64');
  const server = http.createServer((req, res) => {
    if (req.headers.authorization === expected) {
      res.writeHead(200, { 'content-type': 'text/html' });
      res.end('<h1>Welcome, tester</h1>');
    } else {
      res.writeHead(401, { 'www-authenticate': 'Basic realm="lab"', 'content-type': 'text/html' });
      res.end('<h1>Authorization required</h1>');
    }
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}/` }));
  });
}

test('the context passes the Basic-auth login box', async ({ browser }) => {
  const { server, url } = await startLabServer();
  const withoutCredentials = await browser.newContext();
  const withCredentials = await browser.newContext(contextOptions);
  try {
    // First prove the box is real: a context with no credentials is turned away.
    const guest = await withoutCredentials.newPage();
    const guestResponse = await guest.goto(url);
    expect(guestResponse?.status(), 'Without credentials the lab server must answer 401.').toBe(401);

    // Now your settings.
    const page = await withCredentials.newPage();
    const response = await page.goto(url);
    expect(response?.status(), 'The server still said 401. Is the password exactly open-sesame?').toBe(200);
    await expect(page.getByRole('heading')).toHaveText('Welcome, tester');
  } finally {
    await withoutCredentials.close();
    await withCredentials.close();
    await new Promise((resolve) => server.close(resolve));
  }
});
