import { describe, it, expect, afterAll, beforeAll } from 'vitest';
import express from 'express';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { hostnameOf, isLoopbackHost, isLoopbackOrigin, jsonErrorHandler, localOnly } from '../../src/server/security.js';
import { startPracticeApp } from '../../src/practice-app/index.js';

function request(port: number, opts: { method?: string; path?: string; headers?: Record<string, string>; body?: string }): Promise<{ status: number; text: string }> {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method: opts.method ?? 'GET', path: opts.path ?? '/', headers: opts.headers }, (res) => {
      let text = '';
      res.on('data', (c) => (text += String(c)));
      res.on('end', () => resolve({ status: res.statusCode ?? 0, text }));
    });
    req.on('error', reject);
    if (opts.body) req.write(opts.body);
    req.end();
  });
}

describe('loopback helpers', () => {
  it('reads the host name from a Host header and an origin', () => {
    expect(hostnameOf('127.0.0.1:4310')).toBe('127.0.0.1');
    expect(hostnameOf('LOCALHOST:5173')).toBe('localhost');
    expect(hostnameOf('http://127.0.0.1:4320', true)).toBe('127.0.0.1');
    expect(hostnameOf(undefined)).toBeNull();
  });
  it('accepts only loopback host names', () => {
    for (const h of ['127.0.0.1:4310', 'localhost:4310', 'localhost', '127.0.0.1']) expect(isLoopbackHost(h), h).toBe(true);
    for (const h of ['evil.example:4310', '127.0.0.1.evil.example', 'localhost.evil.example:80', '192.168.1.5:4310', '0.0.0.0:4310', undefined, '']) expect(isLoopbackHost(h), String(h)).toBe(false);
  });
  it('accepts no Origin, and only loopback Origins; "null" origins are refused', () => {
    expect(isLoopbackOrigin(undefined)).toBe(true);
    expect(isLoopbackOrigin('http://127.0.0.1:5173')).toBe(true);
    expect(isLoopbackOrigin('http://localhost:4310')).toBe(true);
    expect(isLoopbackOrigin('https://evil.example')).toBe(false);
    expect(isLoopbackOrigin('http://127.0.0.1.evil.example')).toBe(false);
    expect(isLoopbackOrigin('null')).toBe(false);
  });
});

describe('localOnly + jsonErrorHandler on an express app', () => {
  let server: http.Server;
  let port: number;
  beforeAll(async () => {
    const app = express();
    app.set('env', 'production');
    app.use(localOnly);
    app.use(express.json({ limit: '1kb' }));
    app.post('/echo', (req, res) => res.json({ got: req.body }));
    app.get('/ok', (_req, res) => res.json({ ok: true }));
    app.use(jsonErrorHandler);
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => resolve());
    });
    port = (server.address() as AddressInfo).port;
  });
  afterAll(() => new Promise<void>((r) => server.close(() => r())));

  it('answers normal local requests', async () => {
    expect((await request(port, { path: '/ok' })).status).toBe(200);
    expect((await request(port, { path: '/ok', headers: { Host: `localhost:${port}` } })).status).toBe(200);
    expect((await request(port, { path: '/ok', headers: { Origin: 'http://127.0.0.1:5173' } })).status).toBe(200);
  });
  it('blocks a rebound host name (DNS rebinding)', async () => {
    const r = await request(port, { path: '/ok', headers: { Host: 'evil.example:4310' } });
    expect(r.status).toBe(403);
    expect(r.text).toContain('Blocked');
  });
  it('blocks a request that comes from another website', async () => {
    const r = await request(port, { method: 'POST', path: '/echo', headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' }, body: '{"a":1}' });
    expect(r.status).toBe(403);
  });
  it('answers bad JSON and oversized bodies as short JSON, with no stack trace or file path', async () => {
    const bad = await request(port, { method: 'POST', path: '/echo', headers: { 'Content-Type': 'application/json' }, body: '{bad' });
    expect(bad.status).toBe(400);
    expect(JSON.parse(bad.text)).toEqual({ error: 'Malformed JSON body' });
    const big = await request(port, { method: 'POST', path: '/echo', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ x: 'a'.repeat(5000) }) });
    expect(big.status).toBe(413);
    expect(JSON.parse(big.text)).toEqual({ error: 'Request body is too large' });
    for (const t of [bad.text, big.text]) {
      expect(t).not.toMatch(/node_modules|\.js:\d+|at \w+/);
    }
  });
});

describe('practice app host check', () => {
  let app: Awaited<ReturnType<typeof startPracticeApp>>;
  let port: number;
  beforeAll(async () => {
    app = await startPracticeApp({ port: 0, host: '127.0.0.1' });
    port = Number(new URL(app.url).port);
  });
  afterAll(async () => {
    await app.close();
  });
  it('answers its own host names and refuses a rebound one', async () => {
    expect((await request(port, { path: '/api/products' })).status).toBe(200);
    expect((await request(port, { path: '/api/products', headers: { Host: `localhost:${port}` } })).status).toBe(200);
    expect((await request(port, { path: '/api/products', headers: { Host: 'evil.example' } })).status).toBe(403);
    expect((await request(port, { method: 'POST', path: '/__reset', headers: { Host: 'evil.example' } })).status).toBe(403);
  });
  it('still lets the CORS lab see a foreign Origin header (only the Host is checked)', async () => {
    const r = await request(port, { path: '/api/products', headers: { Origin: 'https://other.example' } });
    expect(r.status).toBe(200);
  });
});
