import { test } from 'node:test';
import assert from 'node:assert/strict';
import config from './tag-config.ts';

// The real runner keeps a test when the project grep matches its title. No grep keeps every test.
const titles = [
  'login form shows an error @a11y',
  'checkout total is correct',
  'menu can be opened with the keyboard @a11y',
  'logo looks right @visual',
];
function selected(name: string): string[] {
  const project = (config.projects ?? []).find((p) => p.name === name);
  assert.ok(project, 'The project "' + name + '" is missing. Do not delete it.');
  const grep = project.grep;
  if (!grep) return titles;
  const patterns = Array.isArray(grep) ? grep : [grep];
  return titles.filter((t) => patterns.some((g) => new RegExp(g.source, g.flags.replace('g', '')).test(t)));
}

test('the a11y project runs at least one test', () => {
  assert.ok(selected('a11y').length > 0, 'The a11y project selects zero tests. A green run with zero tests proves nothing. Compare the tag in the grep with the tag in the titles.');
});

test('the a11y project runs exactly the tests tagged @a11y', () => {
  assert.deepEqual(selected('a11y'), [titles[0], titles[2]], 'The a11y project must run the two tests with @a11y in the title, and nothing else.');
});

test('the chromium project still runs every test', () => {
  assert.equal(selected('chromium').length, titles.length, 'Do not add a grep to the chromium project. It must run all tests.');
});
