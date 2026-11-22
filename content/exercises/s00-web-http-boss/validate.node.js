import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './pageload.js';

test('the six steps are in the right order', () => {
  assert.deepEqual(m.steps, [
    'You type the address',
    'DNS finds the address number',
    'The browser sends the request',
    'The server sends the response',
    'The browser reads the HTML',
    'The page appears',
  ], `Your order is: ${JSON.stringify(m.steps)}. DNS comes before the request, and the server's response comes before the browser can read HTML.`);
});
