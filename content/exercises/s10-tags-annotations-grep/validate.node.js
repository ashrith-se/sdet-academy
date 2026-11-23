import { test } from 'node:test';
import assert from 'node:assert/strict';
import { smokeOnly, skipSlow } from './grep.js';

// Playwright tests the pattern against: project, file, group, test name and tags.
const names = [
  'chromium login.spec.js login page shows a welcome message @smoke',
  'chromium login.spec.js login page shows an error @regression',
  'chromium shop.spec.js shop search works @smoke @slow',
  'chromium report.spec.js report loads the smoke data',
  'chromium cart.spec.js cart count is right @regression @slow',
];
const hit = (pattern, name) => new RegExp(pattern).test(name);

test('the pattern is text', () => {
  assert.equal(typeof smokeOnly, 'string', 'smokeOnly must be text in quotes.');
});

test('smokeOnly matches the tests tagged @smoke', () => {
  assert.ok(hit(smokeOnly, names[0]), 'The first test has the @smoke tag, so your pattern must match it.');
  assert.ok(hit(smokeOnly, names[2]), 'The shop test has the @smoke tag too, so your pattern must match it.');
});

test('smokeOnly does not match tests without the tag', () => {
  assert.ok(!hit(smokeOnly, names[1]), 'The @regression test must not match.');
  assert.ok(!hit(smokeOnly, names[3]), 'The report test has the plain word "smoke" but no tag. Include the @ so it does not match.');
  assert.ok(!hit(smokeOnly, names[4]), 'The cart test has no @smoke tag, so it must not match.');
});

test('skipSlow leaves out only the slow tests', () => {
  assert.ok(hit(skipSlow, names[2]) && hit(skipSlow, names[4]), 'Both @slow tests must match skipSlow, so they are left out.');
  assert.ok(!hit(skipSlow, names[0]) && !hit(skipSlow, names[1]) && !hit(skipSlow, names[3]), 'Tests without @slow must not match skipSlow.');
});
