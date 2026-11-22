import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkLogin } from './robot.js';
test('robot approves the healthy app', async () => { assert.equal(await checkLogin(process.env.PRACTICE_URL), true); });
