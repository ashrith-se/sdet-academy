import { test } from 'node:test';
import assert from 'node:assert/strict';
import { predictNpmRun } from './predict.js';

const PKG = '{"name":"tiny-greeter","version":"0.1.0","scripts":{"greet":"node greet.js","check":"node --test"}}';
test('an existing script prints the two header lines', () => {
  assert.deepEqual(predictNpmRun(PKG, 'greet'), { stdout: ['', '> tiny-greeter@0.1.0 greet', '> node greet.js', ''], stderr: [] }, 'Blank line, "> name@version script", "> command", blank line, all on stdout.');
});
test('another script has its own command in the header', () => {
  assert.deepEqual(predictNpmRun(PKG, 'check').stdout, ['', '> tiny-greeter@0.1.0 check', '> node --test', ''], 'The header uses the script name and its command.');
});
test('a missing script reports on stderr only', () => {
  assert.deepEqual(predictNpmRun(PKG, 'nope'), { stdout: [], stderr: ['npm error Missing script: "nope"', 'npm error', 'npm error To see a list of scripts, run:', 'npm error   npm run'] }, 'Nothing on stdout; four npm error lines on stderr.');
});
test('no scripts section at all behaves like a missing script', () => {
  assert.deepEqual(predictNpmRun('{"name":"a","version":"1.0.0"}', 'x').stdout, [], 'No scripts means every script name is missing.');
  assert.equal(predictNpmRun('{"name":"a","version":"1.0.0"}', 'x').stderr[0], 'npm error Missing script: "x"', 'Same message.');
});
test('invalid JSON throws', () => {
  assert.throws(() => predictNpmRun('{oops', 'x'), Error, 'npm cannot read a broken package.json.');
});
