import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyCd } from './cd.js';

test('cd into a subfolder', () => {
  assert.equal(applyCd('/home/sam', 'projects'), '/home/sam/projects', 'cd projects from /home/sam should land in /home/sam/projects.');
});
test('cd .. goes up and is cleaned', () => {
  assert.equal(applyCd('/home/sam/projects', '..'), '/home/sam', 'The result must not contain "..". The path has to be normalised.');
});
test('cd . stays where you are', () => {
  assert.equal(applyCd('/home/sam', '.'), '/home/sam', '"." means this folder: nothing should change.');
});
test('cd with an absolute argument replaces the cwd', () => {
  assert.equal(applyCd('/home/sam', '/tmp'), '/tmp', 'An absolute argument starts from the top. Do not glue it to the old cwd.');
});
test('cd .. at the root stays at the root', () => {
  assert.equal(applyCd('/', '..'), '/', 'There is nothing above the root folder.');
});
test('mixed steps are collapsed', () => {
  assert.equal(applyCd('/home/sam', 'a/../b/./c'), '/home/sam/b/c', 'a/.. cancels out, . disappears.');
});
