import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gitignore } from './gitignore.ts';

// A small checker for the three line kinds taught in the lesson (folder/, file, *.ending).
// Lines that start with # are comments. Other patterns are not supported here.
function isIgnored(text: string, path: string): boolean {
  const lines = text.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  return lines.some((line) => {
    if (line.endsWith('/')) return path.startsWith(line) || path.includes('/' + line);
    if (line.startsWith('*.')) return path.endsWith(line.slice(1));
    return path === line;
  });
}

test('the saved login files in auth/ are ignored', () => {
  assert.equal(isIgnored(gitignore, 'auth/user.json'), true, 'auth/user.json holds a session cookie, so it must be ignored. Did you add a line for the auth/ folder (with the slash at the end)?');
  assert.equal(isIgnored(gitignore, 'auth/admin.json'), true, 'Every file in auth/ must be ignored, not only user.json.');
});
test('the old lines are still there', () => {
  assert.equal(isIgnored(gitignore, 'node_modules/express/index.js'), true, 'Keep the node_modules/ line.');
  assert.equal(isIgnored(gitignore, 'test-results/trace.zip'), true, 'Keep the test-results/ line.');
});
test('normal project files are NOT ignored', () => {
  for (const file of ['package.json', 'playwright.config.js', 'tests/login.spec.js', 'src/app.js']) {
    assert.equal(isIgnored(gitignore, file), false, `${file} must stay in the repository. Your new line is too wide.`);
  }
});
