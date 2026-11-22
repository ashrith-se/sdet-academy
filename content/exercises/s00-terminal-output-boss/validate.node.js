import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diagnose } from './triage.js';

const d = (exitCode, stderr) => diagnose({ exitCode, stderr });
test('success wins over any text', () => {
  assert.equal(d(0, 'Warning: ENOENT somewhere in a log'), 'success', 'Exit code 0 is success, even if stderr mentions scary words.');
});
test('a busy port', () => {
  assert.equal(d(1, 'Error: listen EADDRINUSE: address already in use 127.0.0.1:4320'), 'port-in-use', 'EADDRINUSE means another process holds the port.');
});
test('command not found in three shells', () => {
  assert.equal(d(127, 'bash: nodee: command not found'), 'command-not-found', 'bash wording.');
  assert.equal(d(1, "nodee : The term 'nodee' is not recognized as the name of a cmdlet, function, script file, or operable program."), 'command-not-found', 'PowerShell wording.');
  assert.equal(d(1, "'nodee' is not recognized as an internal or external command, operable program or batch file."), 'command-not-found', 'cmd wording.');
  assert.equal(d(9009, ''), 'command-not-found', 'The numeric code alone is enough.');
});
test('permission problems', () => {
  assert.equal(d(126, ''), 'permission', 'Code 126: not executable.');
  assert.equal(d(1, 'bash: ./build.sh: Permission denied'), 'permission', 'bash wording.');
  assert.equal(d(1, "Remove-Item : Access to the path 'C:\\x' is denied."), 'permission', 'PowerShell wording.');
  assert.equal(d(1, "Error: EACCES: permission denied, open '/x'"), 'permission', 'Node wording.');
});
test('missing files and modules', () => {
  assert.equal(d(1, 'bash: ./run.sh: No such file or directory'), 'missing-file', 'bash wording.');
  assert.equal(d(1, "Get-Content : Cannot find path 'C:\\nope.txt' because it does not exist."), 'missing-file', 'PowerShell wording.');
  assert.equal(d(1, "Error: Cannot find module './helpers.js'"), 'missing-file', 'Node wording.');
});
test('network, syntax, unknown', () => {
  assert.equal(d(1, 'npm ERR! code ECONNREFUSED'), 'network', 'Connection refused.');
  assert.equal(d(1, 'getaddrinfo ENOTFOUND registry.example.test'), 'network', 'Name could not be resolved.');
  assert.equal(d(1, 'SyntaxError: Unexpected token }'), 'syntax', 'The code itself is malformed.');
  assert.equal(d(3, 'something strange'), 'unknown', 'No rule matches: unknown.');
  assert.equal(d(1, ''), 'unknown', 'No text, no clue.');
});
test('order of rules: a busy port beats a permission word', () => {
  assert.equal(d(1, 'EADDRINUSE ... permission'), 'port-in-use', 'Earlier rules win.');
});
