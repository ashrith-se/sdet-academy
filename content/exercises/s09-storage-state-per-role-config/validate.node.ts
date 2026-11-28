import { test } from 'node:test';
import assert from 'node:assert/strict';
import { config } from './config.ts';

const find = (name: string) => config.projects.find((p) => p.name === name);

test('the user project uses the user file', () => {
  assert.equal(find('as-user')?.use?.storageState, 'playwright/.auth/user.json', 'The project as-user should use playwright/.auth/user.json.');
});

test('the admin project uses the admin file', () => {
  const file = find('as-admin')?.use?.storageState;
  assert.equal(file, 'playwright/.auth/admin.json', 'The project as-admin uses "' + file + '". Tests for the admin must start with the ADMIN file: playwright/.auth/admin.json.');
});

test('two roles never share one state file', () => {
  const files = config.projects.map((p) => p.use?.storageState).filter(Boolean);
  assert.equal(new Set(files).size, files.length, 'Two projects use the same file. They would both run as the same person.');
});

test('both role projects wait for the setup project', () => {
  for (const name of ['as-user', 'as-admin']) {
    assert.ok(find(name)?.dependencies?.includes('setup'), 'Project ' + name + ' must list "setup" in dependencies. Without it the file may not exist yet.');
  }
});
