import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'yaml';
import { workflow } from './workflow.ts';

function load(): any {
  try {
    return parse(workflow);
  } catch (e) {
    const first = String((e as Error).message).split('\n')[0];
    return assert.fail('Your YAML text does not parse. The parser says: "' + first + '". Fix this line first, then run again.');
  }
}
const steps = (wf: any): any[] => (wf && wf.jobs && wf.jobs.test && Array.isArray(wf.jobs.test.steps) ? wf.jobs.test.steps : []);
const runs = (wf: any): string[] => steps(wf).map((s: any) => (typeof s.run === 'string' ? s.run.trim() : ''));
const clean = (s: unknown): string => String(s).replace(/\$\{\{|\}\}/g, '').replace(/\s+/g, '');

test('the file parses and still has the test job', () => {
  const wf = load();
  assert.ok(wf.jobs && wf.jobs.test, 'Keep the job named test.');
  assert.equal(wf.name, 'Framework tests');
});

test('packages are installed with npm ci', () => {
  const r = runs(load());
  assert.ok(r.includes('npm ci'), 'Use npm ci. It installs exactly what package-lock.json says. Your run lines: ' + JSON.stringify(r));
  assert.ok(!r.includes('npm install'), 'Remove npm install. It may change the lockfile, so two runs may use different packages.');
});

test('the browser is installed before the tests run', () => {
  const r = runs(load());
  const browser = r.findIndex((c) => c.replace(/\s+/g, ' ') === 'npx playwright install --with-deps chromium');
  const run = r.findIndex((c) => c.startsWith('npx playwright test'));
  assert.ok(browser >= 0, 'The browser install step is missing.');
  assert.ok(browser < run, 'The browser must be installed BEFORE npx playwright test. Positions: install=' + browser + ', test=' + run + '. Move the install step up.');
});

test('the password comes from the secret store', () => {
  const wf = load();
  assert.ok(!JSON.stringify(wf).includes('fake-password-1234'), 'The typed password is still in the file. Anyone who can read the repository could read it.');
  assert.equal(clean(wf.jobs.test.env.TEST_PASSWORD), 'secrets.TEST_PASSWORD', 'TEST_PASSWORD must be the text ' + '$' + '{{ secrets.TEST_PASSWORD }}. The parser found: ' + JSON.stringify(wf.jobs.test.env.TEST_PASSWORD));
  assert.equal(wf.jobs.test.env.BASE_URL, 'https://staging.shop.example.test', 'BASE_URL is not secret. Leave it as it was.');
});

test('the report is uploaded even when tests fail', () => {
  const u = steps(load()).find((s: any) => String(s.uses).startsWith('actions/upload-artifact@'));
  assert.ok(u, 'Keep the upload-artifact step.');
  assert.equal(clean(u['if']), '!cancelled()', 'Add if: ' + '$' + '{{ !cancelled() }} to the upload step. Without it, the report is skipped exactly when tests fail, which is when you need it.');
});

test('the job has a time limit', () => {
  const t = load().jobs.test['timeout-minutes'];
  assert.ok(typeof t === 'number' && t > 0 && t <= 60, 'Add timeout-minutes with a number from 1 to 60 under the test job. A stuck test must not run for six hours. Found: ' + JSON.stringify(t));
});
