import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeConfig, academyRuns } from './capstone-config.js';

test('the config has three projects, one for each browser', () => {
  const c = makeConfig(false);
  assert.ok(Array.isArray(c.projects), 'projects must be a list.');
  assert.deepEqual(c.projects.map((p) => p.name).sort(), ['chromium', 'firefox', 'webkit'], 'The projects are ' + JSON.stringify(c.projects.map((p) => p.name)) + '. Add one project for each browser: chromium, firefox and webkit.');
  for (const p of c.projects) {
    assert.equal(p.use && p.use.browserName, p.name, 'The project "' + p.name + '" must set use.browserName to "' + p.name + '". Did you change both names when you copied the line?');
  }
});

test('tests inside one file run in parallel', () => {
  assert.equal(makeConfig(false).fullyParallel, true, 'fullyParallel must be true. With false, the tests inside one file run one after the other.');
});

test('on CI there are 4 workers and 2 retries', () => {
  const c = makeConfig(true);
  assert.equal(c.workers, 4, 'On CI (isCI is true) workers must be 4. You wrote ' + JSON.stringify(c.workers) + '. Use isCI ? 4 : 1.');
  assert.equal(c.retries, 2, 'On CI retries must be 2. You wrote ' + JSON.stringify(c.retries) + '. Use isCI ? 2 : 0.');
});

test('on your own computer there is 1 worker and no retries', () => {
  const c = makeConfig(false);
  assert.equal(c.workers, 1, 'On your computer (isCI is false) workers must be 1. You wrote ' + JSON.stringify(c.workers) + '.');
  assert.equal(c.retries, 0, 'On your computer retries must be 0, so a flaky test is not hidden. You wrote ' + JSON.stringify(c.retries) + '.');
});

test('you state honestly what the academy runner uses', () => {
  assert.deepEqual(academyRuns, { browsers: ['chromium'], workers: 1, retries: 0 }, 'The academy runner uses one browser (chromium), one worker and no retries. You wrote ' + JSON.stringify(academyRuns) + '. A config file does not change that.');
});
