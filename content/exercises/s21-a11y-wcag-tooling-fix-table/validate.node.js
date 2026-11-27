import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyFix } from './fixes.js';

test('the image-alt fix gives the image real alt text', () => {
  const out = applyFix('<img src="logo.svg">', 'image-alt');
  assert.match(out, /\salt="[^"]+"/, `The fix for "image-alt" must add alt="some words". The result was: ${out}. An empty fix, or alt="", does not help a screen reader user.`);
});
test('the label fix gives the box a name', () => {
  const out = applyFix('<input type="text">', 'label');
  assert.match(out, /\saria-label="[^"]+"/, `The fix for "label" must add a name. The result was: ${out}`);
});
test('the button-name fix gives the button a name', () => {
  const out = applyFix('<button></button>', 'button-name');
  assert.match(out, /\saria-label="[^"]+"/, `The fix for "button-name" must add a name. The result was: ${out}`);
});
test('the fix keeps the rest of the tag', () => {
  const out = applyFix('<img src="logo.svg">', 'image-alt');
  assert.ok(out.includes('src="logo.svg"'), `The fix must keep the existing attributes. The result was: ${out}`);
});
