import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getEnvironment, ENVIRONMENTS } from './environments.ts';

test('no name gives the local environment', () => {
  assert.equal(getEnvironment(undefined).name, 'local', 'With no name, getEnvironment must return the local settings.');
  assert.equal(getEnvironment('').name, 'local', 'An empty text also means local.');
});

test('a known name gives its own settings', () => {
  const s = getEnvironment('staging');
  assert.equal(s.name, 'staging', 'getEnvironment("staging") must return the staging entry. You returned the entry named ' + s.name + '.');
  assert.equal(s.baseUrl, 'https://staging.shop.example.test');
  assert.equal(getEnvironment('production').allowWrites, false, 'Production must not allow writes. Return the table entry, do not build a new object.');
});

test('an unknown name throws a message that lists the choices', () => {
  assert.throws(
    () => getEnvironment('prod'),
    (e: unknown) => e instanceof Error && e.message === 'Unknown environment "prod". Choose one of: local, staging, production.',
    'Throw an Error with this exact message: Unknown environment "prod". Choose one of: local, staging, production.',
  );
});

test('names that only look like table keys are still unknown', () => {
  for (const bad of ['toString', '__proto__', 'constructor', 'STAGING']) {
    assert.throws(() => getEnvironment(bad), /Unknown environment/, 'The name "' + bad + '" is not in the table. Check with Object.hasOwn(table, name), not with a plain lookup.');
  }
});

test('the table itself is unchanged', () => {
  assert.deepEqual(Object.keys(ENVIRONMENTS), ['local', 'staging', 'production'], 'Keep the three environments in the table.');
  assert.equal(ENVIRONMENTS.local.baseUrl, 'http://127.0.0.1:4320');
});
