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

test('the workflow parses and has a test job with steps', () => {
  const wf = load();
  assert.ok(stepsOf(wf, 'test').length > 0, 'The test job needs a steps list. Keep the indentation of the other steps.');
});
test('the first step downloads the code with actions/checkout', () => {
  const steps = stepsOf(load(), 'test');
  assert.ok(String(steps[0] && steps[0].uses).startsWith('actions/checkout@'), 'The first step must use actions/checkout, written as: uses: actions/checkout@v4. The first step is now: ' + JSON.stringify(steps[0]));
});
test('the other steps are still there in order', () => {
  const steps = stepsOf(load(), 'test');
  assert.equal(steps.length, 4, 'There should be 4 steps: checkout, setup-node, npm ci, playwright test. You have ' + steps.length + '.');
  assert.ok(String(steps[1].uses).startsWith('actions/setup-node@'), 'The second step should be setup-node.');
  assert.equal(steps[2].run, 'npm ci', 'The third step should run npm ci.');
  assert.equal(steps[3].run, 'npx playwright test', 'The fourth step should run npx playwright test.');
});
test('the workflow runs on push and on pull requests', () => {
  const wf = load();
  assert.ok(wf.on && 'push' in wf.on && 'pull_request' in wf.on, 'Keep both triggers under on: push and pull_request. The parser found on = ' + JSON.stringify(wf.on) + '. (The key is the text "on", not true.)');
});
