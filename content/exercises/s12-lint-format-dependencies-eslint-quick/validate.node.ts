import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ESLint } from 'eslint';
import { config } from './eslint-config.ts';

// A small sample with four planted problems. The real ESLint reads it with YOUR config.
const sample = [
  'let counter = 1;', // prefer-const: never changed
  'const unused = 2;', // no-unused-vars
  'if (counter == 3) {', // eqeqeq
  '  console.log("step");', // no-console
  '}',
  '',
].join('\n');

async function lint() {
  const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: config as never, cwd: process.cwd() });
  const results = await eslint.lintText(sample, { filePath: 'sample.js' });
  return results[0].messages;
}

function level(messages: { ruleId: string | null; severity: number }[], rule: string): string {
  const m = messages.find((x) => x.ruleId === rule);
  return !m ? 'off' : m.severity === 2 ? 'error' : 'warn';
}

test('the config is a list of objects and ESLint accepts it', async () => {
  assert.ok(Array.isArray(config), 'The config must stay a list: export const config = [ { ... } ].');
  const messages = await lint();
  assert.ok(Array.isArray(messages), 'ESLint could not read your config. Use only off, warn or error as levels.');
});

test('an unused variable stops the run', async () => {
  assert.equal(level(await lint(), 'no-unused-vars'), 'error', 'no-unused-vars must be "error". An unused variable is probably a bug, so the run must fail.');
});

test('prefer-const only shows a message', async () => {
  assert.equal(level(await lint(), 'prefer-const'), 'warn', 'prefer-const must be "warn". It is a style tip, not a bug, so it shows a message and the run still passes.');
});

test('console.log is not checked, and == still stops the run', async () => {
  const messages = await lint();
  assert.equal(level(messages, 'no-console'), 'off', 'no-console must be "off". The team logs steps with console.log on purpose.');
  assert.equal(level(messages, 'eqeqeq'), 'error', 'eqeqeq must stay "error". It was done for you.');
});
