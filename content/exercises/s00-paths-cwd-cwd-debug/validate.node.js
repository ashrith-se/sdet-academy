import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './launch.js';

import path from 'node:path';
test('the relative path config.json lands on the real file', () => {
  const found = path.posix.resolve(m.launchFolder, 'config.json');
  assert.equal(found, '/home/priya/app/config.json', `Launching from "${m.launchFolder}" the script looks for ${found}, but the file is in /home/priya/app. A relative path starts from the launch folder.`);
});
