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

const ref = (name        ) => new RegExp('^\\$\\{\\{\\s*secrets\\.' + name + '\\s*\\}\\}$');
test('the text parses and env is a map', () => {
  const wf = load();
  assert.ok(wf && typeof wf.env === 'object' && wf.env !== null, 'The file needs an env map with BASE_URL, API_TOKEN and DB_PASSWORD.');
});
test('no typed secret is left anywhere in the file', () => {
  const wf = load();
  const all = JSON.stringify(wf);
  assert.ok(!all.includes('fake-token-1234'), 'The typed token is still in the file. A real token typed here would leak to everyone who can read the repository.');
  assert.ok(!all.includes('fake-password-5678'), 'The typed password is still in the file. Replace it with a secret reference.');
});
test('API_TOKEN and DB_PASSWORD point to secrets with the same name', () => {
  const wf = load();
  assert.match(String(wf.env.API_TOKEN), ref('API_TOKEN'), 'API_TOKEN should be the text: ' + '$' + '{{ secrets.API_TOKEN }}. The parser found: ' + JSON.stringify(wf.env.API_TOKEN) + '. In the JavaScript file, write a backslash before the dollar sign.');
  assert.match(String(wf.env.DB_PASSWORD), ref('DB_PASSWORD'), 'DB_PASSWORD should be the text: ' + '$' + '{{ secrets.DB_PASSWORD }}. The parser found: ' + JSON.stringify(wf.env.DB_PASSWORD));
});
test('BASE_URL and the job are unchanged', () => {
  const wf = load();
  assert.equal(wf.env.BASE_URL, 'http://127.0.0.1:4320', 'BASE_URL is not secret. Leave it as it was.');
  assert.equal(stepsOf(wf, 'smoke').length, 1, 'Keep the one step in the smoke job.');
});
