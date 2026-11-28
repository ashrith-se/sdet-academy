import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig, describeConfig } from './config.ts';

test('with an empty env the local defaults are used', () => {
  const c = loadConfig({});
  assert.equal(c.envName, 'local');
  assert.equal(c.baseUrl, 'http://127.0.0.1:4320');
  assert.equal(c.user, 'user@example.test');
  assert.equal(c.password, 'Password123!', 'The local password defaults to Password123! when TEST_PASSWORD is not set.');
  assert.equal(c.ci, false);
  assert.equal(c.workers, 1, 'Locally the default is 1 worker.');
});

test('in CI the default is 2 workers', () => {
  assert.equal(loadConfig({ CI: 'true' }).workers, 2, 'When CI is "true" and WORKERS is not set, use 2 workers.');
});

test('WORKERS is read and checked', () => {
  assert.equal(loadConfig({ WORKERS: '4' }).workers, 4, 'WORKERS=4 must give 4 workers (a number, not the text "4").');
  assert.equal(loadConfig({ WORKERS: '16', CI: 'true' }).workers, 16);
  for (const bad of ['0', '17', 'abc', '2.5', '-1', '1e1']) {
    assert.throws(() => loadConfig({ WORKERS: bad }), /WORKERS must be a whole number from 1 to 16/, 'WORKERS="' + bad + '" is not allowed. It must be a whole number from 1 to 16.');
  }
});

test('BASE_URL replaces the address of the environment', () => {
  assert.equal(loadConfig({ BASE_URL: 'http://127.0.0.1:9999' }).baseUrl, 'http://127.0.0.1:9999');
  assert.equal(loadConfig({ BASE_URL: '' }).baseUrl, 'http://127.0.0.1:4320', 'An empty BASE_URL counts as not set.');
});

test('a secret is required outside the local environment', () => {
  assert.throws(() => loadConfig({ TEST_ENV: 'staging' }), /Missing secret TEST_PASSWORD for staging/, 'Staging has no default password. Throw: Missing secret TEST_PASSWORD for staging');
  assert.throws(() => loadConfig({ TEST_ENV: 'production', TEST_PASSWORD: '' }), /Missing secret TEST_PASSWORD for production/, 'An empty password counts as missing.');
  const c = loadConfig({ TEST_ENV: 'staging', TEST_PASSWORD: 'fake-secret-1' });
  assert.equal(c.password, 'fake-secret-1');
  assert.equal(c.baseUrl, 'https://staging.shop.example.test');
});

test('an unknown environment is refused', () => {
  assert.throws(() => loadConfig({ TEST_ENV: 'prod' }), /Unknown TEST_ENV "prod"/);
});

test('the description never shows the password', () => {
  const c = loadConfig({ TEST_ENV: 'staging', TEST_PASSWORD: 'fake-secret-1', CI: 'true' });
  const text = describeConfig(c);
  assert.ok(!text.includes('fake-secret-1'), 'The log line must not contain the real password. You wrote: ' + text);
  assert.equal(text, 'staging https://staging.shop.example.test as user@example.test password ******** workers 2');
});

test('the config works against the real practice app', async () => {
  const c = loadConfig({ BASE_URL: process.env.PRACTICE_URL });
  const health = await fetch(c.baseUrl + '/health');
  assert.equal(health.status, 200, 'The address from your config must reach the app. baseUrl was ' + c.baseUrl);
  const login = await fetch(c.baseUrl + '/api/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: c.user, password: c.password }),
  });
  assert.equal(login.status, 200, 'The user and password from your config must log in to the practice app.');
});
