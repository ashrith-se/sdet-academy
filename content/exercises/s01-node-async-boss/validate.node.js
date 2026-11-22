import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './serve.js';

test('the server greets the page that was asked for', async () => {
  const { server, port } = await m.startServer();
  try {
    const reply = await fetch('http://127.0.0.1:' + port + '/demo');
    assert.equal(await reply.text(), 'hello from /demo', 'The server should answer exactly: hello from /demo. Check PREFIX, including the space at the end.');
  } finally {
    server.close();
  }
});
