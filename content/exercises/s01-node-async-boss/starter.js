import http from 'node:http';

// 👉 YOUR TURN: the server should say "hello from " followed by the page
export const PREFIX = 'goodbye from ';

// Already written: starts a server that listens only on this computer (127.0.0.1).
export function startServer() {
  const server = http.createServer((request, response) => {
    response.end(PREFIX + request.url);
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}
