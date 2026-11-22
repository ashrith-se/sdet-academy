import { test } from 'node:test';
import assert from 'node:assert/strict';
import { link } from './link.js';

test('the link closes with </a>', () => {
  assert.ok(link('/docs', 'Docs').endsWith('</a>'), 'A closing tag needs a slash: </a>. Without it the browser thinks a second link has started and everything after it becomes a link.');
});
test('the href value is wrapped in double quotes', () => {
  assert.ok(link('/docs', 'Docs').includes('href="/docs"'), 'Attribute values belong in quotes: href="/docs". Unquoted values break as soon as the value has a space.');
});
test('the whole element is exactly right', () => {
  assert.equal(link('/a b', 'Go'), '<a href="/a b">Go</a>', 'Expected <a href="/a b">Go</a>.');
});
