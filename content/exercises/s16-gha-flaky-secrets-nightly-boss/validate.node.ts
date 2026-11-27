import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'yaml';
import { workflow } from './workflow.ts';

function load(): any {
  let doc: any;
  try {
    doc = parse(workflow);
  } catch (e) {
    assert.fail('The YAML text could not be read. Check the spaces and quotes. Reader message: ' + (e as Error).message);
  }
  assert.ok(doc && typeof doc === 'object' && doc.jobs, 'The workflow text should be a YAML document with "on:" and "jobs:".');
  return doc;
}
const nightly = (doc: any): any => Object.values<any>(doc.jobs)[0];
const SECRET_REF = /^\$\{\{\s*secrets\.PRACTICE_PASSWORD\s*\}\}$/;

test('it runs every day at 01:15 UTC', () => {
  const doc = load();
  const cron = doc.on?.schedule?.[0]?.cron;
  assert.ok(cron, 'Under "on:", add "schedule:" and then a line like "- cron: ..." (a dash, then cron).');
  const f = String(cron).trim().split(/\s+/);
  assert.deepEqual(f, ['15', '1', '*', '*', '*'], 'The order is minute, hour, day-of-month, month, day-of-week. For 01:15 every day you need "15 1 * * *". You have "' + cron + '".');
});
test('a person can still start it by hand', () => {
  const on = load().on;
  assert.ok(on && 'workflow_dispatch' in on, 'Keep "workflow_dispatch:" under "on:". It adds a button to start the run by hand.');
});
test('the job uses the staging environment', () => {
  const env = nightly(load()).environment;
  const name = typeof env === 'string' ? env : env?.name;
  assert.equal(name, 'staging', 'Add "environment: staging" to the job, level with runs-on. That is where the environment secrets live. You have: ' + JSON.stringify(env));
});
test('the password comes from a secret and is never typed in the file', () => {
  const job = nightly(load());
  const value = String(job.env?.PRACTICE_PASSWORD ?? '');
  assert.match(value, SECRET_REF, 'Under env, add PRACTICE_PASSWORD with the value secrets.PRACTICE_PASSWORD inside a dollar-and-double-braces block. You have "' + value + '".');
  assert.ok(!JSON.stringify(load()).includes('Password123!'), 'Never type the password in the file. Read it from secrets.');
});
test('the report is uploaded even when tests fail, and kept for 14 days', () => {
  const up = (nightly(load()).steps ?? []).find((s: any) => String(s.uses ?? '').startsWith('actions/upload-artifact'));
  assert.ok(up, 'Keep the actions/upload-artifact@v4 step.');
  assert.match(String(up.if ?? ''), /always\(\)|!\s*cancelled\(\)/, 'The upload step needs an "if:" that still runs after a failed test run. You have: ' + JSON.stringify(up.if));
  assert.equal(up.with?.['retention-days'], 14, 'Under "with:", add "retention-days: 14" so old reports are deleted after 14 days. You have: ' + JSON.stringify(up.with?.['retention-days']));
});
test('the job can only read the code and cannot hang for ever', () => {
  const doc = load();
  assert.equal(doc.permissions?.contents, 'read', 'Keep "permissions: contents: read". A test run does not need to write to the repository.');
  assert.ok(Number(nightly(doc)['timeout-minutes']) > 0, 'Keep "timeout-minutes". It stops a stuck run from using machine time all night.');
});
