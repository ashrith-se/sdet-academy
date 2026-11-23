import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstFrameInMyCode } from './frames.ts';

const one = `Error: boom
    at helper (/work/node_modules/playwright/lib/a.js:1:1)
    at /work/tests/login.spec.ts:7:41
    at /work/node_modules/playwright/lib/b.js:2:2`;
const two = `Error: boom
    at /work/node_modules/playwright-core/lib/x.js:9:9
    at Object.<anonymous> (/work/tests/checkout/pay.spec.ts:30:5)
    at /work/tests/helpers/user.ts:3:3`;
const three = `Error: expect failed
    at /work/tests/shop.spec.ts:5:10
    at /work/node_modules/playwright/lib/c.js:3:3`;

test('it skips library frames and returns the first frame in your tests (example 1)', () => {
  assert.equal(firstFrameInMyCode(one), 'at /work/tests/login.spec.ts:7:41', 'Expected the frame "at /work/tests/login.spec.ts:7:41". The helper returned something else. Is MY_CODE_FOLDER a word that appears only in your own frames?');
});
test('it returns the FIRST of your frames when there are several (example 2)', () => {
  assert.equal(firstFrameInMyCode(two), 'at Object.<anonymous> (/work/tests/checkout/pay.spec.ts:30:5)', 'Two frames are in your tests. The helper should return the first one (the nearest to the error).');
});
test('it works when your frame is already first (example 3)', () => {
  assert.equal(firstFrameInMyCode(three), 'at /work/tests/shop.spec.ts:5:10', 'Your frame is the first line here, so it should be returned.');
});
