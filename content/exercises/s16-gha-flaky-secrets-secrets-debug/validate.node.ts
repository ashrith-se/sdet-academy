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
const SECRET_REF = /^\$\{\{\s*secrets\.[A-Za-z0-9_]+\s*\}\}$/;
const SENSITIVE_NAME = /pass|secret|token|key/i;
// Every env block: the whole workflow, each job and each step.
function envBlocks(doc: any): Record<string, unknown>[] {
  const blocks: any[] = [doc.env];
  for (const job of Object.values<any>(doc.jobs)) {
    blocks.push(job.env);
    for (const step of job.steps ?? []) blocks.push(step.env);
  }
  return blocks.filter(Boolean);
}
const allStrings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v as object).flatMap(allStrings) : []);

test('the cron text is a real time: minute 0-59 and hour 0-23', () => {
  const cron = load().on?.schedule?.[0]?.cron;
  assert.ok(cron, 'Keep a schedule with a cron line under "on:".');
  const f = String(cron).trim().split(/\s+/);
  assert.equal(f.length, 5, 'A cron text has 5 fields: minute hour day-of-month month day-of-week. You have ' + f.length + '.');
  assert.ok(Number(f[0]) >= 0 && Number(f[0]) <= 59, 'The first field is the MINUTE and goes from 0 to 59. You wrote "' + f[0] + '".');
  assert.ok(Number(f[1]) >= 0 && Number(f[1]) <= 23, 'The second field is the HOUR and goes from 0 to 23. You wrote "' + f[1] + '". There is no hour 30, so this cron would never match.');
});
test('the cron runs Monday to Friday at 02:30 UTC', () => {
  const f = String(load().on?.schedule?.[0]?.cron ?? '').trim().split(/\s+/);
  assert.equal(f[0], '30', 'Minute should be 30 for 02:30. The order is minute, then hour. You have minute "' + f[0] + '".');
  assert.equal(f[1], '2', 'Hour should be 2 for 02:30. You have hour "' + f[1] + '".');
  assert.deepEqual([f[2], f[3]], ['*', '*'], 'Day of month and month should both be * (every day, every month).');
  assert.ok(['1-5', 'MON-FRI'].includes(f[4]), 'Day of week should be 1-5 (Monday to Friday). You have "' + f[4] + '".');
});
test('no password is typed in the file', () => {
  const strings = allStrings(load());
  assert.ok(!strings.some((s: string) => s.includes('Password123!')), 'The password text is still in the file. Anyone who can read the repository can read it. Use a secret instead.');
});
test('sensitive environment values come from secrets', () => {
  for (const env of envBlocks(load())) {
    for (const [name, value] of Object.entries(env)) {
      if (SENSITIVE_NAME.test(name)) {
        assert.match(String(value), SECRET_REF, name + ' looks like a secret. Its value should read from GitHub secrets, in the form: secrets.NAME inside a dollar-and-double-braces block. You have "' + value + '".');
      }
    }
  }
});
