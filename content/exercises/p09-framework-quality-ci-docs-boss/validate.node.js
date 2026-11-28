import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reviewFramework } from './review.js';

const healthy = {
  folders: ['tests', 'pages', 'components', 'fixtures', 'api', 'data', 'config', 'utils'],
  hasReadme: true,
  readmeHasRunCommand: true,
  webAddressInTests: false,
  secretsInRepo: false,
  locatorsInTests: false,
  usesFixtures: true,
  trace: 'on-first-retry',
  hardWaits: 0,
  sharedStateBetweenTests: false,
  ciFile: true,
};
const ids = (s) => reviewFramework(s).map((f) => f.id);

test('a healthy framework has no findings', () => {
  assert.deepEqual(reviewFramework(healthy), [], 'A framework with no problems must give an empty list. You returned: ' + JSON.stringify(ids(healthy)));
});

test('each problem alone gives exactly its own finding', () => {
  const cases = [
    ['structure', { folders: ['tests', 'pages'] }],
    ['readme', { hasReadme: false }],
    ['readme', { readmeHasRunCommand: false }],
    ['web-address-in-tests', { webAddressInTests: true }],
    ['secrets-in-repo', { secretsInRepo: true }],
    ['locators-in-tests', { locatorsInTests: true }],
    ['no-fixtures', { usesFixtures: false }],
    ['no-trace', { trace: 'off' }],
    ['hard-waits', { hardWaits: 3 }],
    ['shared-state', { sharedStateBetweenTests: true }],
    ['no-ci', { ciFile: false }],
  ];
  for (const [id, change] of cases) {
    assert.deepEqual(ids({ ...healthy, ...change }), [id], 'With only this change ' + JSON.stringify(change) + ' the review must list exactly ["' + id + '"]. You returned ' + JSON.stringify(ids({ ...healthy, ...change })));
  }
});

test('other trace settings are fine', () => {
  for (const trace of ['on', 'on-first-retry', 'retain-on-failure']) {
    assert.deepEqual(ids({ ...healthy, trace }), [], 'The trace setting "' + trace + '" is allowed. Only "off" is a finding.');
  }
});

test('one waiting call is already a finding, zero is not', () => {
  assert.deepEqual(ids({ ...healthy, hardWaits: 1 }), ['hard-waits']);
  assert.deepEqual(ids({ ...healthy, hardWaits: 0 }), []);
});

test('a broken framework lists every problem, in checklist order', () => {
  const broken = { ...healthy, folders: [], hasReadme: false, secretsInRepo: true, trace: 'off', hardWaits: 9, sharedStateBetweenTests: true, ciFile: false };
  assert.deepEqual(ids(broken), ['structure', 'readme', 'secrets-in-repo', 'no-trace', 'hard-waits', 'shared-state', 'no-ci'], 'Add your four checks AFTER the six given checks, in this order: no-trace, hard-waits, shared-state, no-ci. You returned ' + JSON.stringify(ids(broken)));
});

test('every finding has a helpful message', () => {
  const all = { ...healthy, folders: [], hasReadme: false, webAddressInTests: true, secretsInRepo: true, locatorsInTests: true, usesFixtures: false, trace: 'off', hardWaits: 2, sharedStateBetweenTests: true, ciFile: false };
  const f = reviewFramework(all);
  assert.equal(f.length, 10, 'With every problem present the review must list 10 findings. You returned ' + f.length + '.');
  for (const item of f) assert.ok(item.message.length > 20, 'The finding "' + item.id + '" needs a message that says what to do.');
});
