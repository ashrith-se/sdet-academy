import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'yaml';
import { workflow } from './workflow.ts';

function load(): any {
  try {
    return parse(workflow);
  } catch (e: any) {
    const first = String(e.message).split('\n')[0];
    return assert.fail('Your YAML text does not parse. The parser says: "' + first + '". Fix this line first, then run again.');
  }
}
const stepsOf = (wf: any, job: string): any[] => (wf && wf.jobs && wf.jobs[job] && Array.isArray(wf.jobs[job].steps) ? wf.jobs[job].steps : []);
const clean = (s: unknown): string => String(s).replace(/\$\{\{|\}\}/g, '').replace(/\s+/g, '');

const runs = (wf: any): string[] => stepsOf(wf, 'test').map((s: any) => (typeof s.run === 'string' ? s.run.trim() : ''));
test('the workflow runs on push and on pull requests', () => {
  const wf = load();
  assert.ok(wf.on && typeof wf.on === 'object' && 'push' in wf.on, 'Keep the push trigger.');
  assert.ok('pull_request' in wf.on, 'Add a pull_request key under on:. It sits at the same indentation as push:. The parser found on = ' + JSON.stringify(wf.on));
});
test('packages are installed with npm ci, not npm install', () => {
  const r = runs(load());
  assert.ok(r.includes('npm ci'), 'Use npm ci. It installs exactly the versions in package-lock.json and fails if the lockfile is out of date. Your run commands: ' + JSON.stringify(r));
  assert.ok(!r.includes('npm install'), 'Remove npm install. It can change the lockfile, so two runs may use different packages.');
});
test('the browser is installed with its system packages', () => {
  const r = runs(load());
  const i = r.findIndex((c) => c.split(/\s+/).join(' ') === 'npx playwright install --with-deps chromium');
  assert.ok(i >= 0, 'Add a step with the run line: npx playwright install --with-deps chromium. Your run commands: ' + JSON.stringify(r));
});
test('the order is: npm ci, browser install, tests', () => {
  const r = runs(load());
  const ci = r.indexOf('npm ci');
  const browser = r.findIndex((c) => c.startsWith('npx playwright install'));
  const run = r.findIndex((c) => c.startsWith('npx playwright test'));
  assert.ok(ci >= 0 && ci < browser && browser < run, 'The steps must run in this order: npm ci, then the browser install, then npx playwright test. Found positions: ci=' + ci + ', browser=' + browser + ', test=' + run + '.');
});
test('the report upload from before is unchanged', () => {
  const wf = load();
  const u = stepsOf(wf, 'test').find((s: any) => String(s.uses).startsWith('actions/upload-artifact@'));
  assert.ok(u, 'Keep the upload-artifact step.');
  assert.equal(clean(u['if']), '!cancelled()', 'Keep the condition: ' + '$' + '{{ !cancelled() }}.');
});
