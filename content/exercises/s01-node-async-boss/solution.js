import http from 'node:http';

export const PREFIX = 'hello from ';

export function startServer() {
  const server = http.createServer((request, response) => {
    response.end(PREFIX + request.url);
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}
