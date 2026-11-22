import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './addfolder.js';

const folders = () => m.PATH.split(':');
test('the new folder is in PATH', () => {
  assert.ok(folders().includes('/opt/tools/bin'), `PATH is "${m.PATH}". It must include the folder /opt/tools/bin as its own item, separated by a colon.`);
});
test('the old folders are still in PATH', () => {
  assert.ok(folders().includes('/usr/bin') && folders().includes('/bin'), 'You removed an old folder. Keep /usr/bin and /bin. Only ADD the new one.');
});
test('there are no empty items', () => {
  assert.ok(folders().every((f) => f !== ''), 'There is an empty item, caused by a double colon or a colon at the start or end. Remove the extra colon.');
});
