import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './package.js';

test('the package is named tiny-greeter', () => {
  assert.equal(m.pkg.name, 'tiny-greeter', `The name is "${m.pkg.name}". Write tiny-greeter between the quotes.`);
});
test('the test tool is a dev dependency, not a runtime dependency', () => {
  assert.ok(m.pkg.devDependencies['@playwright/test'], '@playwright/test must be listed under devDependencies.');
  assert.equal(m.pkg.dependencies['@playwright/test'], undefined, '@playwright/test is still listed under dependencies. Move it, do not copy it.');
});
