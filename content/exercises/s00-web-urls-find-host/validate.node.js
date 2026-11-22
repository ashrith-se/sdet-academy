import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './host.js';

test('the host is shop.example.test', () => {
  assert.equal(m.host, 'shop.example.test', `You wrote "${m.host}". In https://shop.example.test/cart, "https" is the scheme and "/cart" is the path. The computer's name sits between them.`);
});
