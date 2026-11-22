import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isValidPackageName } from './name.js';

test('ordinary lowercase names are valid', () => {
  for (const ok of ['tiny-greeter', 'a', 'my.pkg', 'my_pkg', 'shop2', 'x~y']) {
    assert.equal(isValidPackageName(ok), true, JSON.stringify(ok) + ' uses only allowed characters and starts with a letter or digit: valid.');
  }
});
test('scoped names are valid', () => {
  assert.equal(isValidPackageName('@acme/shop-tests'), true, '@scope/name is the format of scoped packages like @playwright/test.');
  assert.equal(isValidPackageName('@playwright/test'), true, 'A real scoped package name.');
});
test('capitals, spaces and odd characters are invalid', () => {
  for (const bad of ['My App', 'UpperCase', 'has space', 'x!', 'bad/slash', '']) {
    assert.equal(isValidPackageName(bad), false, JSON.stringify(bad) + ' breaks a rule: lowercase only, no spaces, URL-safe characters.');
  }
});
test('leading dot or underscore and reserved names are invalid', () => {
  for (const bad of ['.hidden', '_private', 'node_modules']) {
    assert.equal(isValidPackageName(bad), false, JSON.stringify(bad) + ' is not allowed.');
  }
});
test('broken scopes are invalid', () => {
  for (const bad of ['@scope', '@/x', '@scope/', '@a/b/c']) {
    assert.equal(isValidPackageName(bad), false, JSON.stringify(bad) + ' is not a valid scoped name.');
  }
});
test('length and type limits', () => {
  assert.equal(isValidPackageName('a'.repeat(214)), true, '214 characters is the maximum.');
  assert.equal(isValidPackageName('a'.repeat(215)), false, '215 is too long.');
  assert.equal(isValidPackageName(42), false, 'Not a string.');
});
