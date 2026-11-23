import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig } from './load-config.js';

const good = { USER_PASSWORD: 'fake-password-for-tests' };

test('a good setup gives a config with defaults', () => {
  const config = loadConfig(good);
  assert.equal(config.envName, 'test', 'Without TEST_ENV the environment is "test".');
  assert.equal(config.baseUrl, 'http://127.0.0.1:4320', 'The test environment uses the local practice app.');
  assert.equal(config.user, 'user@example.test', 'The default user is user@example.test.');
  assert.equal(config.password, 'fake-password-for-tests', 'The password comes from USER_PASSWORD.');
});

test('BASE_URL beats the table, and staging has its own address', () => {
  assert.equal(loadConfig({ ...good, BASE_URL: 'http://127.0.0.1:9999' }).baseUrl, 'http://127.0.0.1:9999', 'When BASE_URL is set it must win.');
  assert.equal(loadConfig({ ...good, TEST_ENV: 'staging' }).baseUrl, 'https://staging.example.test', 'Staging uses the staging address from the table.');
});

test('a missing password stops early and never prints a secret', () => {
  assert.throws(() => loadConfig({}), /USER_PASSWORD/, 'Without USER_PASSWORD, throw an error that names USER_PASSWORD.');
  assert.throws(() => loadConfig({ USER_PASSWORD: '' }), /USER_PASSWORD/, 'An empty password is also missing.');
});

test('an unknown environment is refused', () => {
  assert.throws(() => loadConfig({ ...good, TEST_ENV: 'qa' }), /Unknown TEST_ENV/, 'TEST_ENV=qa is not one of the four names.');
});

test('production is refused', () => {
  assert.throws(() => loadConfig({ ...good, TEST_ENV: 'production' }), /production/, 'Tests must never run against production. Throw an error that says so.');
});

test('the error messages never contain the password', () => {
  try {
    loadConfig({ USER_PASSWORD: 'fake-password-for-tests', TEST_ENV: 'production' });
  } catch (error) {
    assert.ok(!String(error.message).includes('fake-password-for-tests'), 'An error message must not include the secret.');
    return;
  }
  assert.fail('production should throw');
});
