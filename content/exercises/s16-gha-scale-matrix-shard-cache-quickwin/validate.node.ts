import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'yaml';
import { workflow } from './workflow.ts';

function load(): any {
  let doc: any;
  try {
    doc = parse(workflow);
  } catch (e) {
    assert.fail('The YAML text could not be read. Check the spaces at the start of each line. YAML uses spaces, never tabs. Reader message: ' + (e as Error).message);
  }
  assert.ok(doc && typeof doc === 'object', 'The workflow text should be a YAML document with keys such as name, on and jobs.');
  return doc;
}
const steps = (doc: any): any[] => Object.values<any>(doc.jobs ?? {}).flatMap((j) => j.steps ?? []);

test('the setup-node step turns on the npm cache', () => {
  const setup = steps(load()).find((s) => String(s.uses ?? '').startsWith('actions/setup-node'));
  assert.ok(setup, 'Keep the actions/setup-node@v4 step. It is the step that can cache npm.');
  assert.equal(setup.with?.cache, 'npm', 'Under "with:" of the setup-node step, add the line "cache: npm". It must line up with node-version. Found: ' + JSON.stringify(setup.with?.cache));
});
test('the browser folder is not cached by hand', () => {
  const bad = steps(load()).find((s) => String(s.uses ?? '').startsWith('actions/cache') && String(s.with?.path ?? '').includes('ms-playwright'));
  assert.equal(bad, undefined, 'Do not cache the browser folder yet. Browsers are big and must match the Playwright version. Downloading them each run is the safe start.');
});
test('the other steps are still there', () => {
  const runs = steps(load()).map((s) => s.run).filter(Boolean);
  assert.ok(runs.includes('npm ci'), 'Keep the step "npm ci". The cache only speeds it up.');
  assert.ok(runs.includes('npx playwright test'), 'Keep the step that runs the tests: "npx playwright test".');
});
