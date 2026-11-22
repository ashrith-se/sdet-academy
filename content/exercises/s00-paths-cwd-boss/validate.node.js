import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runCds } from './session.js';

test('walks down and up', () => {
  const r = runCds('/home/sam', '/home/sam', ['projects', 'academy', '..']);
  assert.deepEqual(r.history, ['/home/sam/projects', '/home/sam/projects/academy', '/home/sam/projects'], 'Record the folder after every command.');
  assert.equal(r.cwd, '/home/sam/projects', 'cwd is the last history entry.');
});
test('cd with no argument, ~ and ~/x use the home folder', () => {
  assert.deepEqual(runCds('/home/sam', '/tmp', ['']).history, ['/home/sam'], 'Plain cd goes home.');
  assert.deepEqual(runCds('/home/sam', '/tmp', ['~']).history, ['/home/sam'], '~ is home.');
  assert.deepEqual(runCds('/home/sam', '/tmp', ['~/notes']).history, ['/home/sam/notes'], '~/notes is "notes" inside home.');
});
test('cd - jumps back and forth', () => {
  const r = runCds('/home/sam', '/work', ['/etc', '-', '-']);
  assert.deepEqual(r.history, ['/etc', '/work', '/etc'], 'cd - returns to the previous folder, then back again.');
});
test('cd - at the very start goes to the start folder', () => {
  assert.deepEqual(runCds('/home/sam', '/work', ['-']).history, ['/work'], 'Before any change, the previous folder is the start folder.');
});
test('no commands means nothing happens', () => {
  assert.deepEqual(runCds('/home/sam', '/work', []), { cwd: '/work', history: [] }, 'An empty session leaves you where you started.');
});
test('absolute arguments and .. at the top', () => {
  assert.deepEqual(runCds('/h', '/a/b', ['/', '..', 'x/../y']).history, ['/', '/', '/y'], 'Root stays root when you go up; x/.. cancels.');
});
