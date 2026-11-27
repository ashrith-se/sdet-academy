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

const steps = (wf     ) => stepsOf(wf, 'e2e');
const idx = (wf     , pred                     ) => steps(wf).findIndex(pred);
const isRun = (cmd        ) => (s     ) => typeof s.run === 'string' && s.run.trim().split(/\s+/).join(' ') === cmd;
test('the workflow has triggers, a job and a Linux runner', () => {
  const wf = load();
  assert.ok(wf.on && 'push' in wf.on && 'pull_request' in wf.on, 'Keep push and pull_request under on:.');
  assert.ok(String(wf.jobs && wf.jobs.e2e && wf.jobs.e2e['runs-on']).startsWith('ubuntu'), 'The job e2e should keep runs-on: ubuntu-latest.');
  assert.equal(wf.jobs.e2e['timeout-minutes'], 15, 'Keep timeout-minutes: 15. A timeout stops a stuck run.');
});
test('checkout is the first step and Node 24 is set up with the npm cache', () => {
  const wf = load();
  assert.ok(String(steps(wf)[0] && steps(wf)[0].uses).startsWith('actions/checkout@'), 'Keep actions/checkout as the first step.');
  const i = idx(wf, (s) => String(s.uses).startsWith('actions/setup-node@'));
  assert.ok(i === 1, 'Add the actions/setup-node step right after checkout. It is at position ' + i + ' (0 means first, -1 means missing).');
  const w = steps(wf)[i].with || {};
  assert.ok(String(w['node-version']).startsWith('24'), 'setup-node needs with: node-version: 24. Found: ' + JSON.stringify(w['node-version']));
  assert.equal(w.cache, 'npm', 'setup-node needs with: cache: npm so the downloaded packages are saved. Found: ' + JSON.stringify(w.cache));
});
test('packages come from the lockfile', () => {
  const wf = load();
  assert.ok(idx(wf, isRun('npm ci')) > 1, 'Add a step with run: npm ci after setup-node.');
});
test('the browser is installed before the tests run', () => {
  const wf = load();
  const b = idx(wf, isRun('npx playwright install --with-deps chromium'));
  const t = idx(wf, (s) => typeof s.run === 'string' && s.run.trim().startsWith('npx playwright test'));
  assert.ok(b > idx(wf, isRun('npm ci')) && b >= 0, 'Add run: npx playwright install --with-deps chromium after npm ci.');
  assert.ok(t > b, 'The step run: npx playwright test must come after the browser install. Positions: browser=' + b + ', test=' + t + '.');
});
test('a failing test is allowed to fail the pipeline', () => {
  const wf = load();
  const s = steps(wf).find((x     ) => typeof x.run === 'string' && x.run.trim().startsWith('npx playwright test'));
  assert.ok(s, 'Add a step that runs npx playwright test.');
  assert.ok(!/\|\||;|&&\s*true/.test(s.run), 'Do not hide the exit code. Use only: npx playwright test. You have: ' + JSON.stringify(s.run));
  for (const x of steps(wf)) assert.ok(!x['continue-on-error'], 'No step may use continue-on-error. It hides failures.');
});
test('the report is uploaded as an artifact, also after a failure', () => {
  const wf = load();
  const t = idx(wf, (x) => typeof x.run === 'string' && x.run.trim().startsWith('npx playwright test'));
  const ui = idx(wf, (x) => String(x.uses).startsWith('actions/upload-artifact@'));
  assert.ok(ui > t && t >= 0, 'Add the actions/upload-artifact step after the test step. Positions: test=' + t + ', upload=' + ui + '.');
  const u = steps(wf)[ui];
  assert.ok(['!cancelled()', 'always()'].includes(clean(u['if'])), 'The upload needs if: ' + '$' + '{{ !cancelled() }} so it runs after a failure. You have: ' + JSON.stringify(u['if']));
  assert.equal(u.with && u.with.name, 'playwright-report', 'Set with: name: playwright-report.');
  assert.ok(String(u.with && u.with.path).startsWith('playwright-report'), 'Set with: path: playwright-report/ because that is where Playwright writes the HTML report.');
});
