import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planNpmRun } from './run.js';

const PKG = { name: 'demo', version: '1.0.0', scripts: { prebuild: 'rimraf dist', build: 'tsc', postbuild: 'echo built', test: 'playwright test', start: 'node server.js' } };
test('npm run <name> runs that script', () => {
  assert.deepEqual(planNpmRun(PKG, ['run', 'start']), { commands: [{ script: 'start', command: 'node server.js' }] }, 'One script, one command.');
});
test('test and start are shortcuts', () => {
  assert.deepEqual(planNpmRun(PKG, ['test']), { commands: [{ script: 'test', command: 'playwright test' }] }, '"npm test" is "npm run test".');
  assert.deepEqual(planNpmRun(PKG, ['start']).commands.map((c) => c.script), ['start'], '"npm start" is "npm run start".');
});
test('pre and post hooks run around the main script', () => {
  assert.deepEqual(planNpmRun(PKG, ['run', 'build']).commands.map((c) => c.script), ['prebuild', 'build', 'postbuild'], 'prebuild first, postbuild last, because they exist.');
});
test('extra arguments after -- go to the main command only', () => {
  assert.deepEqual(planNpmRun(PKG, ['run', 'test', '--', '--headed', '--workers=1']), { commands: [{ script: 'test', command: 'playwright test --headed --workers=1' }] }, 'Words after -- are appended to the main command.');
  assert.deepEqual(planNpmRun(PKG, ['run', 'build', '--', '--noEmit']).commands.map((c) => c.command), ['rimraf dist', 'tsc --noEmit', 'echo built'], 'Hooks do not receive the extra arguments.');
});
test('listing and errors', () => {
  assert.deepEqual(planNpmRun(PKG, ['run']), { list: ['prebuild', 'build', 'postbuild', 'test', 'start'] }, '"npm run" alone lists the scripts in package order.');
  assert.deepEqual(planNpmRun(PKG, ['run', 'deploy']), { error: 'Missing script: "deploy"' }, 'npm prints: Missing script: "deploy".');
  assert.deepEqual(planNpmRun({ name: 'x' }, ['test']), { error: 'Missing script: "test"' }, 'A package without scripts has no test.');
  assert.deepEqual(planNpmRun(PKG, ['frobnicate']), { error: 'Unknown command: frobnicate' }, 'Not a command we model.');
});
