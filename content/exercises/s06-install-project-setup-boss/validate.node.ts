import { test } from 'node:test';
import assert from 'node:assert/strict';
import { whatIsIt, needsApproval } from './project-map.ts';

test('every item has the right purpose letter', () => {
  const want = { 'playwright.config.ts': 'A', 'package.json': 'C', 'tests/': 'B', 'playwright-report/': 'D', 'test-results/': 'E' };
  for (const [name, letter] of Object.entries(want)) {
    assert.equal(whatIsIt[name], letter, name + ' should be ' + letter + ', but you wrote "' + whatIsIt[name] + '". Re-read the letters at the top of the file.');
  }
});

test('the command that downloads browsers is the one that needs approval', () => {
  assert.equal(needsApproval, 'npx playwright install',
    'You wrote "' + needsApproval + '". Only the install command downloads browsers. Version and test commands only use files already on the machine.');
});
