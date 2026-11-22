import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './ready.js';

import http from 'node:http';
import net from 'node:net';
async function freePort() {
  return await new Promise((resolve) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => resolve(port)); });
  });
}
test('waits for a server that starts after half a second', async () => {
  const port = await freePort();
  let server;
  const timer = setTimeout(() => {
    server = http.createServer((req, res) => res.end('ready'));
    server.listen(port, '127.0.0.1');
  }, 500);
  try {
    const ok = await m.waitForServer('http://127.0.0.1:' + port + '/');
    assert.equal(ok, true, 'The server needs about half a second. With TRIES=' + m.TRIES + ' and a pause of ' + m.DELAY_MS + ' ms the code gave up too early. Allow more tries.');
  } finally {
    clearTimeout(timer);
    server?.close();
  }
});
test('gives up when no server ever starts', async () => {
  const port = await freePort();
  const ok = await m.waitForServer('http://127.0.0.1:' + port + '/');
  assert.equal(ok, false, 'When nothing listens, waitForServer must give up and return false. Do not remove the loop.');
});
