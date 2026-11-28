import { test } from 'node:test';
import assert from 'node:assert/strict';
import { saveStates } from './save-states.ts';

async function runSetup() {
  const files = new Map<string, { cookie: string }>();
  await saveStates(
    async (role: string) => ({ cookie: 'cookie-of-' + role }),
    async (file: string, state: { cookie: string }) => { files.set(file, state); },
  );
  return files;
}

test('every role gets its own file', async () => {
  const files = await runSetup();
  assert.equal(files.size, 2, 'Only ' + files.size + ' file was written. The second role overwrote the first. Use a different file name for each role.');
});

test('the admin file holds the admin state and the user file holds the user state', async () => {
  const files = await runSetup();
  const byRole = (role: string) => [...files].find(([file]) => file.includes(role));
  assert.equal(byRole('user')?.[1].cookie, 'cookie-of-user', 'The file for the user should hold the user cookie. Put the role in the file name.');
  assert.equal(byRole('admin')?.[1].cookie, 'cookie-of-admin', 'The file for the admin should hold the admin cookie. Put the role in the file name.');
});

test('the files are inside the auth folder', async () => {
  const files = await runSetup();
  for (const file of files.keys()) {
    assert.ok(file.startsWith('auth/') && file.endsWith('.json'), 'File "' + file + '" should look like auth/<role>.json, so one .gitignore line can hide the whole folder.');
  }
});
