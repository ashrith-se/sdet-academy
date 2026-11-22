import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unsafeFiles } from './unsafe.js';

test('secrets, keys and saved sessions are unsafe', () => {
  assert.deepEqual(
    unsafeFiles(['.env', '.env.local', 'config/server.pem', 'keys/id.key', 'auth/state.json']),
    ['.env', '.env.local', 'config/server.pem', 'keys/id.key', 'auth/state.json'],
    'Environment files, private keys and saved login state must never be committed.',
  );
});
test('templates and ordinary source are safe', () => {
  assert.deepEqual(unsafeFiles(['.env.example', '.env.sample', 'src/app.js', 'README.md', 'src/auth/login.js', 'docs/auth/notes.md', 'auth/README.md']), [], '.env.example is a template without real values. Only top-level auth/*.json is a saved session.');
});
test('generated output and dependencies are unsafe', () => {
  assert.deepEqual(
    unsafeFiles(['node_modules/pkg/index.js', 'packages/web/node_modules/x/y.js', 'dist/bundle.js', 'test-results/a/trace.zip', 'playwright-report/index.html', '.runtime/ws/run1.txt', 'debug.log', 'logs/today.log']),
    ['node_modules/pkg/index.js', 'packages/web/node_modules/x/y.js', 'dist/bundle.js', 'test-results/a/trace.zip', 'playwright-report/index.html', '.runtime/ws/run1.txt', 'debug.log', 'logs/today.log'],
    'node_modules is unsafe at any depth; dist, test-results, playwright-report and .runtime at the top level; and log files anywhere.',
  );
});
test('the original order is kept and safe files are removed', () => {
  assert.deepEqual(unsafeFiles(['src/a.js', '.env', 'src/b.js', 'dist/x.js']), ['.env', 'dist/x.js'], 'Return only the unsafe ones, in the order they were given.');
});
test('src/dist is source, not build output', () => {
  assert.deepEqual(unsafeFiles(['src/dist/helper.js']), [], 'Only a TOP-LEVEL dist folder is build output.');
});
