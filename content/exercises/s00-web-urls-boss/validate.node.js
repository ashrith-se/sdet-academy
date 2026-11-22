import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveLinks } from './links.js';

const BASE = 'http://localhost:4320/shop.html';
const one = (href) => resolveLinks(BASE, [href])[0];
test('relative links keep the origin', () => {
  assert.deepEqual(one('/login.html'), { href: '/login.html', url: 'http://localhost:4320/login.html', sameOrigin: true, secure: false }, 'A leading slash starts from the site root, same origin.');
  assert.equal(one('../a').url, 'http://localhost:4320/a', '.. climbs one path level but cannot go above the root.');
  assert.equal(one('?q=1').url, 'http://localhost:4320/shop.html?q=1', 'A query-only href keeps the path of the current page.');
  assert.equal(one('#top').url, 'http://localhost:4320/shop.html#top', 'A fragment-only href stays on the page.');
});
test('protocol-relative and absolute links', () => {
  assert.deepEqual(one('//cdn.test/x'), { href: '//cdn.test/x', url: 'http://cdn.test/x', sameOrigin: false, secure: false }, '// borrows the scheme of the base page but changes the host: different origin.');
  assert.deepEqual(one('https://localhost:4320/x'), { href: 'https://localhost:4320/x', url: 'https://localhost:4320/x', sameOrigin: false, secure: true }, 'Same host and port but a different scheme is a different origin.');
});
test('origin compares scheme, host AND port', () => {
  assert.equal(one('http://localhost:4321/x').sameOrigin, false, 'Another port is another origin.');
  assert.equal(resolveLinks('http://x.test/a', ['http://x.test:80/b'])[0].sameOrigin, true, 'An explicit default port is the same origin.');
});
test('non-web or broken links give a null url', () => {
  assert.deepEqual(one('mailto:team@example.test'), { href: 'mailto:team@example.test', url: null, sameOrigin: false, secure: false }, 'mailto: is not a web page.');
  assert.equal(one('javascript:alert(1)').url, null, 'javascript: links are never followed.');
  assert.equal(one('http://').url, null, 'Broken address.');
});
test('order is preserved and an empty list is fine', () => {
  assert.deepEqual(resolveLinks(BASE, ['/a', '/b']).map((r) => r.href), ['/a', '/b'], 'One result per href, in order.');
  assert.deepEqual(resolveLinks(BASE, []), [], 'No links, no results.');
});
