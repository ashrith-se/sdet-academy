import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './init.js';

test('npm init -y creates package.json', () => {
  assert.equal(m.createdFile, 'package.json', `You wrote "${m.createdFile}". npm init writes the project description file: package.json.`);
});
