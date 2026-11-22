import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './order.js';

test('the new node (v24) is the one that runs', () => {
  const folders = m.PATH.split(':');
  const firstWithNode = folders.find((f) => ['/opt/old-node/bin', '/usr/local/bin'].includes(f));
  assert.equal(firstWithNode, '/usr/local/bin', `In your PATH the first folder with a node is "${firstWithNode}". Put /usr/local/bin before /opt/old-node/bin.`);
});
test('both folders and /usr/bin are still in PATH', () => {
  const folders = m.PATH.split(':');
  for (const f of ['/opt/old-node/bin', '/usr/local/bin', '/usr/bin']) assert.ok(folders.includes(f), `PATH lost the folder ${f}. Only change the ORDER and keep the colons between the folders.`);
});
