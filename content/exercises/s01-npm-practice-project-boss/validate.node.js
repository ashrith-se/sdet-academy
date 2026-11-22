import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './package.js';

test('the package has the right name and version', () => {
  assert.equal(m.pkg.name, 'tiny-greeter', 'The name should be tiny-greeter.');
  assert.equal(m.pkg.version, '1.0.0', 'The version should be 1.0.0.');
});
test('the module type allows import', () => {
  assert.equal(m.pkg.type, 'module', 'The type should be module.');
});
test('npm start runs greet.js', () => {
  assert.equal(m.pkg.scripts.start, 'node greet.js', 'The start script should be: node greet.js');
});
test('the greeting works', () => {
  assert.equal(m.greeting('Sam'), 'Hello, Sam!', 'Leave the greeting function as it is.');
});
