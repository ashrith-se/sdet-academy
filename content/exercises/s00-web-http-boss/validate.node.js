import { test } from 'node:test';
import assert from 'node:assert/strict';
import { traceLoad } from './trace.js';

const base = process.env.PRACTICE_URL;
test('the login page needs a stylesheet and a script, in that order', async () => {
  const r = await traceLoad(base, '/login.html');
  assert.deepEqual(r.page, { status: 200, mediaType: 'text/html' }, 'Phase 1: the HTML itself.');
  assert.deepEqual(r.resources.map((x) => [x.path, x.type, x.status]), [['/style.css', 'css', 200], ['/login.js', 'js', 200]], 'Phase 2: every stylesheet and script, in document order, each with its own status.');
  assert.equal(r.resources[0].mediaType, 'text/css', 'Report the media type without charset.');
  assert.equal(r.resources[1].mediaType, 'text/javascript', 'Scripts are text/javascript.');
});
test('the home page only needs a stylesheet', async () => {
  const r = await traceLoad(base, '/');
  assert.deepEqual(r.resources.map((x) => x.path), ['/style.css'], 'No scripts on the home page.');
});
test('the shop page has its own script', async () => {
  const r = await traceLoad(base, '/shop.html');
  assert.deepEqual(r.resources.map((x) => x.path), ['/style.css', '/shop.js'], 'Shop: stylesheet then script.');
});
test('a missing page loads nothing else', async () => {
  const r = await traceLoad(base, '/nope.html');
  assert.equal(r.page.status, 404, 'The page itself is 404.');
  assert.deepEqual(r.resources, [], 'No HTML (it is JSON), no sub-resources.');
});
