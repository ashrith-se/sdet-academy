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

test('nodeLts is text, not a number', () => {
  const cfg = load();
  assert.equal(typeof cfg.nodeLts, 'string', 'nodeLts should be text. YAML read it as ' + typeof cfg.nodeLts + ' with the value ' + cfg.nodeLts + '. Put quotes around the version.');
});
test('nodeLts keeps its last zero', () => {
  const cfg = load();
  assert.equal(cfg.nodeLts, '22.10', 'The version must be exactly 22.10, with the zero. You have: ' + JSON.stringify(cfg.nodeLts));
});
test('the other lines are unchanged', () => {
  const cfg = load();
  assert.equal(cfg.node, 24, 'Leave node: 24 as a plain number.');
  assert.equal(cfg.npm, 11, 'Leave npm: 11 as a plain number.');
  assert.equal(cfg.chromium, '130.0', 'Leave chromium as the quoted text "130.0".');
});
