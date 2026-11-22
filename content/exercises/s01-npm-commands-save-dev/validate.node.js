import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './install.js';

test('the command installs vitest as a dev dependency', () => {
  const words = m.command.trim().split(/\s+/);
  assert.ok(words[0] === 'npm' && (words[1] === 'install' || words[1] === 'i'), 'The command must start with: npm install');
  assert.ok(words.includes('vitest'), 'The command must name the package vitest.');
  assert.ok(words.includes('--save-dev') || words.includes('-D'), `Your command is "${m.command}". Add --save-dev (or -D) so npm lists vitest under devDependencies.`);
});
