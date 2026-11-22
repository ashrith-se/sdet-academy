import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveFrom } from './resolve.js';

test('a plain relative path is added to the cwd', () => {
  assert.equal(resolveFrom('/home/sam/app', 'src/index.js'), '/home/sam/app/src/index.js', 'Stand in /home/sam/app, walk into src, find index.js.');
});
test('.. climbs one folder up and . stays put', () => {
  assert.equal(resolveFrom('/home/sam/app', '../data/a.json'), '/home/sam/data/a.json', '.. leaves "app" and goes to /home/sam first.');
  assert.equal(resolveFrom('/home/sam/app', './x.txt'), '/home/sam/app/x.txt', '. means "this folder".');
});
test('an absolute path ignores the cwd', () => {
  assert.equal(resolveFrom('/home/sam/app', '/etc/hosts'), '/etc/hosts', 'An absolute path already says where it is; the cwd does not matter.');
});
test('climbing past the root stops at the root', () => {
  assert.equal(resolveFrom('/home', '../../..'), '/', 'You cannot go above the root folder.');
});
test('Windows style works too', () => {
  assert.equal(resolveFrom('C:\\Users\\sam', 'docs\\a.txt', 'win32'), 'C:\\Users\\sam\\docs\\a.txt', 'With style "win32" use path.win32.');
  assert.equal(resolveFrom('C:\\Users\\sam', '..\\Public', 'win32'), 'C:\\Users\\Public', '.. works on Windows too.');
  assert.equal(resolveFrom('C:\\Users\\sam', 'D:\\data', 'win32'), 'D:\\data', 'A path with another drive letter is absolute.');
});
