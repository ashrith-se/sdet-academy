import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tryAuthMethods } from './auth-methods.js';

const base = process.env.PRACTICE_URL;

test('the demo API key, Basic auth and a token open their doors', async () => {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const r = await tryAuthMethods(base);
  assert.equal(r.apiKey, 200, `The API key call answered ${r.apiKey}, not 200. Is the key exactly academy-demo-key?`);
  assert.equal(r.basic, 200, `Basic auth should answer 200 but answered ${r.basic}.`);
  assert.equal(r.token, 200, `A fresh token should open the ticket list (200) but answered ${r.token}.`);
});

test('wrong or missing proof is refused with 401', async () => {
  const r = await tryAuthMethods(base);
  assert.equal(r.wrongApiKey, 401, `A wrong API key must give 401 but gave ${r.wrongApiKey}.`);
  assert.equal(r.noLogin, 401, `A request with no login must give 401 but gave ${r.noLogin}. If it gave 200, the API lets anonymous users in.`);
  assert.equal(r.tokenAfterLogout, 401, `After logout the token must give 401 but gave ${r.tokenAfterLogout}. A dead token must not work.`);
});
