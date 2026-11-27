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

test('the YAML text parses without an error', () => {
  const cfg = load();
  assert.equal(typeof cfg, 'object', 'The parser should give back a map (an object). Check the spaces at the start of each line.');
});
test('settings holds retries and workers as numbers', () => {
  const cfg = load();
  assert.deepEqual(cfg.settings, { retries: 2, workers: 1 }, 'Both retries and workers must sit inside settings, with the same indentation (two spaces). The parser found: ' + JSON.stringify(cfg.settings));
});
test('the browsers list is still there', () => {
  const cfg = load();
  assert.deepEqual(cfg.browsers, ['chromium', 'firefox'], 'Keep the browsers list as it was: chromium and firefox. Found: ' + JSON.stringify(cfg.browsers));
  assert.equal(cfg.project, 'Practice app', 'Keep the project line as it was.');
});
