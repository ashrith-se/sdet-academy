import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'yaml';
import { workflow } from './workflow.js';

function load()      {
  try {
    return parse(workflow);
  } catch (e     ) {
    const first = String(e.message).split('\n')[0];
    return assert.fail('Your YAML text does not parse. The parser says: "' + first + '". Fix this line first, then run again.');
  }
}
const stepsOf = (wf     , job        )        => (wf && wf.jobs && wf.jobs[job] && Array.isArray(wf.jobs[job].steps) ? wf.jobs[job].steps : []);
const clean = (s         )         => String(s).replace(/\$\{\{|\}\}/g, '').replace(/\s+/g, '');

const testStep = (wf     ) => stepsOf(wf, 'test').find((s     ) => typeof s.run === 'string' && s.run.includes('playwright test'));
const upload = (wf     ) => stepsOf(wf, 'test').find((s     ) => String(s.uses).startsWith('actions/upload-artifact@'));
test('the test step is the plain Playwright command', () => {
  const s = testStep(load());
  assert.ok(s, 'There must be a step that runs npx playwright test.');
  assert.equal(String(s.run).trim(), 'npx playwright test', 'The run line should be exactly: npx playwright test. Anything like "|| true" or "; exit 0" hides the exit code. You have: ' + JSON.stringify(s.run));
});
test('no step or job is allowed to ignore a failure', () => {
  const wf = load();
  const jobFlag = wf.jobs.test['continue-on-error'];
  assert.ok(!jobFlag, 'The job must not use continue-on-error: true. That also hides failures.');
  for (const s of stepsOf(wf, 'test')) assert.ok(!s['continue-on-error'], 'The step "' + (s.name || s.run || s.uses) + '" uses continue-on-error. That hides failures.');
});
test('the report upload runs after a failure too', () => {
  const u = upload(load());
  assert.ok(u, 'Keep the upload-artifact step.');
  assert.ok(['!cancelled()', 'always()'].includes(clean(u['if'])), 'The upload step must run after a test failure. Use if: ' + '$' + '{{ !cancelled() }}. Your condition is: ' + JSON.stringify(u['if']) + '. "success()" means only when all earlier steps passed.');
});
test('the upload still sends the report folder', () => {
  const u = upload(load());
  assert.equal(u.with.path, 'playwright-report/', 'The upload should send the folder playwright-report/. Found: ' + JSON.stringify(u.with));
});
