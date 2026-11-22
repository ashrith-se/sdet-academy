import { test } from 'node:test';
import assert from 'node:assert/strict';
import { preCommitCheck } from './guard.js';

test('a clean commit passes', () => {
  const r = preCommitCheck({ stagedFiles: [{ path: 'src/app.js', size: 1200 }, { path: '.env.example', size: 40 }], diff: "+++ b/src/app.js\n+const x = 1;\n+  password: process.env.PASSWORD," });
  assert.deepEqual(r, { ok: true, problems: [] }, 'Nothing here is unsafe: .env.example is a template, and reading from process.env is the right pattern.');
});
test('unsafe files are reported in order', () => {
  const r = preCommitCheck({ stagedFiles: [{ path: 'src/a.js', size: 10 }, { path: '.env', size: 30 }, { path: 'auth/state.json', size: 900 }], diff: '' });
  assert.equal(r.ok, false, 'ok must be false when there are problems.');
  assert.deepEqual(r.problems, [{ type: 'unsafe-file', path: '.env' }, { type: 'unsafe-file', path: 'auth/state.json' }], 'Report each unsafe file in staging order.');
});
test('large files are reported, after unsafe for the same file', () => {
  const r = preCommitCheck({ stagedFiles: [{ path: 'video.mp4', size: 1_000_001 }, { path: 'x.log', size: 2_000_000 }, { path: 'ok.bin', size: 1_000_000 }], diff: '' });
  assert.deepEqual(r.problems, [{ type: 'large-file', path: 'video.mp4' }, { type: 'unsafe-file', path: 'x.log' }, { type: 'large-file', path: 'x.log' }], 'More than 1,000,000 bytes is large (exactly 1,000,000 is fine). A file can be both unsafe and large: unsafe first.');
});
test('secrets in the diff are reported by line number after the file problems', () => {
  const diff = ['+++ b/c.js', "+  apiKey: 'FAKE-sk_live_51Habcdef0123456789',", '+  timeoutMs: 5000,', '+API_KEY=abcd1234efgh5678', '+API_KEY=<your-key-here>', '+-----BEGIN PRIVATE KEY-----'].join('\n');
  const r = preCommitCheck({ stagedFiles: [{ path: '.env.local', size: 5 }], diff });
  assert.deepEqual(r.problems, [{ type: 'unsafe-file', path: '.env.local' }, { type: 'secret', line: 2 }, { type: 'secret', line: 4 }, { type: 'secret', line: 6 }], 'File problems first, then one secret entry per secret line (lines 2, 4 and 6 here).');
});
test('removed lines are not secrets', () => {
  const r = preCommitCheck({ stagedFiles: [], diff: "-  token: 'oldoldoldtoken1',\n+  token: process.env.TOKEN," });
  assert.deepEqual(r, { ok: true, problems: [] }, 'Deleting a secret from the code is good news; only ADDED lines are checked.');
});
