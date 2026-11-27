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
  assert.equal(typeof cfg, 'object', 'The parser should give back a map. Remove the tab and close the quote.');
});
test('the settings group is correct', () => {
  const cfg = load();
  assert.deepEqual(cfg.settings, { retries: 2, workers: 1 }, 'settings should hold retries: 2 and workers: 1. Found: ' + JSON.stringify(cfg.settings));
});
test('title and owner are separate text values', () => {
  const cfg = load();
  assert.equal(cfg.title, 'Nightly run', 'title should be exactly Nightly run. If the quote is not closed, the parser swallows the next lines too. Found: ' + JSON.stringify(cfg.title));
  assert.equal(cfg.owner, 'Sam Tester', 'owner should be Sam Tester. Found: ' + JSON.stringify(cfg.owner));
  assert.equal(cfg.name, 'Nightly checks', 'Keep the name line as it was.');
});
