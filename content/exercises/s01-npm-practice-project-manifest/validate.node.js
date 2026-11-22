import { test } from 'node:test';
import assert from 'node:assert/strict';
import { packageJsonText } from './manifest.js';

function parsed() {
  assert.equal(typeof packageJsonText, 'string', 'packageJsonText must be a string.');
  try {
    return JSON.parse(packageJsonText);
  } catch (e) {
    assert.fail('The text is not valid JSON (' + e.message + '). Check quotes, commas and TODO leftovers.');
  }
}
test('it is valid JSON and has the identity fields', () => {
  const p = parsed();
  assert.equal(p.name, 'tiny-greeter', 'name must be "tiny-greeter".');
  assert.equal(p.version, '0.1.0', 'version must be "0.1.0".');
  assert.ok(typeof p.description === 'string' && p.description.trim() !== '', 'Add a short, non-empty description.');
});
test('private and module flags', () => {
  const p = parsed();
  assert.equal(p.private, true, '"private": true (a boolean, not the text "true").');
  assert.equal(p.type, 'module', '"type": "module".');
});
test('the greet script', () => {
  const p = parsed();
  assert.deepEqual(p.scripts, { greet: 'node greet.js' }, 'scripts must contain exactly one entry: greet that runs node greet.js.');
});
test('no dependencies at all', () => {
  const p = parsed();
  assert.equal(p.dependencies, undefined, 'No "dependencies": the package uses only built-in Node features.');
  assert.equal(p.devDependencies, undefined, 'No "devDependencies" either.');
});
