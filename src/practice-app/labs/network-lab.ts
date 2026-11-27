import { createHash } from 'node:crypto';
import type { Duplex } from 'node:stream';
import type { IncomingMessage, Server } from 'node:http';
import type { Request, Response } from 'express';
import type { LabModule } from './index.js';

/** Network Mocking Lab (Stage 19). Endpoints under /api/lab/net/*. The pages live in public/net-*.html. */

const P = '/api/lab/net';

const PRODUCTS = [
  'Blue Notebook', 'Red Notebook', 'Black Pen', 'Blue Pen', 'Green Pen', 'Desk Lamp',
  'Desk Mat', 'Coffee Mug', 'Water Bottle', 'Sticky Notes', 'Pencil Case', 'Phone Stand',
].map((name, i) => ({ id: i + 1, name, price: 5 + i }));
const PAGE_SIZE = 4;
const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const first = (v: unknown): string => (typeof v === 'string' ? v : '');

function pageOf(q: string, pageRaw: string) {
  const list = PRODUCTS.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.floor(Number(pageRaw)) || 1), pages);
  return { items: list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), page, pages, total: list.length, q };
}

/** ?simulate=500|429|401|malformed|slow. Returns true when the response was already sent. */
async function simulate(req: Request, res: Response): Promise<boolean> {
  const s = first(req.query.simulate);
  if (s === 'slow') await sleep(3000);
  if (s === '500') {
    res.status(500).json({ error: 'Server error' });
    return true;
  }
  if (s === '429') {
    res.status(429).set('Retry-After', '7').json({ error: 'Too many requests', retryAfter: 7 });
    return true;
  }
  if (s === '401') {
    res.status(401).json({ error: 'Not signed in' });
    return true;
  }
  if (s === 'malformed') {
    res.status(200).type('application/json').send('{"items": [');
    return true;
  }
  return false;
}

function wsFrame(text: string): Buffer {
  const payload = Buffer.from(text, 'utf8');
  const n = payload.length;
  const head = n < 126 ? Buffer.from([0x81, n]) : Buffer.from([0x81, 126, n >> 8, n & 255]);
  return Buffer.concat([head, payload]);
}

function handleWebSocket(req: IncomingMessage, socket: Duplex): void {
  const key = req.headers['sec-websocket-key'];
  if (typeof key !== 'string' || (req.url ?? '').split('?')[0] !== `${P}/ws`) {
    socket.destroy();
    return;
  }
  const accept = createHash('sha1').update(key + GUID).digest('base64');
  socket.write(
    `HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`,
  );
  const timers = new Set<NodeJS.Timeout>();
  const send = (t: string) => {
    if (!socket.destroyed) socket.write(wsFrame(t));
  };
  send('Welcome');
  let buf = Buffer.alloc(0);
  socket.on('data', (chunk: Buffer) => {
    buf = Buffer.concat([buf, chunk]);
    for (;;) {
      if (buf.length < 2) return;
      const opcode = buf[0]! & 0x0f;
      const masked = (buf[1]! & 0x80) !== 0;
      let len = buf[1]! & 0x7f;
      let off = 2;
      if (len === 126) {
        if (buf.length < 4) return;
        len = buf.readUInt16BE(2);
        off = 4;
      } else if (len === 127) {
        socket.destroy(); // frames this large are not supported
        return;
      }
      const need = off + (masked ? 4 : 0) + len;
      if (buf.length < need) return;
      const mask = masked ? buf.subarray(off, off + 4) : undefined;
      const data = Buffer.from(buf.subarray(off + (masked ? 4 : 0), need));
      if (mask) for (let i = 0; i < data.length; i++) data[i] = data[i]! ^ mask[i % 4]!;
      buf = buf.subarray(need);
      if (opcode === 0x8) {
        socket.end(Buffer.from([0x88, 0x00]));
        return;
      }
      if (opcode === 0x1) {
        const text = data.toString('utf8');
        if (text === 'start') {
          for (let n = 1; n <= 3; n++) {
            const t = setTimeout(() => {
              timers.delete(t);
              send(`tick ${n}`);
            }, n * 200);
            timers.add(t);
          }
        } else send(`echo: ${text}`);
      }
    }
  });
  const cleanup = () => {
    for (const t of timers) clearTimeout(t);
    timers.clear();
  };
  socket.on('close', cleanup);
  socket.on('error', () => socket.destroy());
}

export const networkLab: LabModule = {
  mutants: {
    'net-empty-state-missing': 'Products page: an empty result shows a blank page instead of "No products found".',
    'net-error-not-shown': 'Products page: a 5xx server error is ignored. No error message is shown.',
    'net-retry-does-nothing': 'Products page: the Retry button does not send a new request.',
    'net-429-no-message': 'Products page: a 429 response shows the generic error, not "Too many requests, try again in N seconds".',
    'net-malformed-crash': 'Products page: a malformed JSON body leaves "Loading..." on screen forever.',
    'net-pagination-wrong-page': 'Products page: Next asks the server for page + 2.',
    'net-suggest-race': 'Suggestions page: an older, slower response overwrites the newest suggestions.',
    'net-duplicate-submit-allowed': 'Checkout page: a second submit while the first is pending sends a second request.',
    'net-payload-wrong': 'Checkout page: the request body uses "qty" instead of "quantity".',
    'net-offline-no-message': 'Products page: when the browser is offline no message is shown.',
  },
  register(app, ctx) {
    let hits: Record<string, number> = {};
    let flakyCalls = 0;
    let orders: Array<{ id: string; name: string; productId: number; quantity: number }> = [];
    let cacheStats = { served: 0, notModified: 0 };
    let analytics = 0;
    let wsAttached = false;
    ctx.onReset(() => {
      hits = {};
      flakyCalls = 0;
      orders = [];
      cacheStats = { served: 0, notModified: 0 };
      analytics = 0;
    });

    // Reach the http server from the first request, so WebSocket upgrades work without editing index.ts.
    app.use((req, _res, next) => {
      if (!wsAttached) {
        const server = (req.socket as unknown as { server?: Server }).server;
        if (server && typeof server.on === 'function') {
          wsAttached = true;
          server.on('upgrade', handleWebSocket);
        }
      }
      next();
    });
    // Count real hits per endpoint (a mocked request never reaches the server, so it is not counted).
    app.use(P, (req, _res, next) => {
      const key = req.path.split('/')[1] ?? '';
      if (key && key !== 'hits') hits[key] = (hits[key] ?? 0) + 1;
      next();
    });

    app.get(`${P}/hits`, (_req, res) => {
      res.json(hits);
    });

    app.get(`${P}/products`, async (req, res) => {
      if (await simulate(req, res)) return;
      const q = first(req.query.q);
      if (first(req.query.simulate) === 'empty') {
        res.json({ items: [], page: 1, pages: 1, total: 0, q });
        return;
      }
      res.json(pageOf(q, first(req.query.page)));
    });

    app.get(`${P}/flaky`, (_req, res) => {
      flakyCalls += 1;
      if (flakyCalls <= 2) {
        res.status(503).json({ error: 'Temporary failure', attempt: flakyCalls });
        return;
      }
      res.json({ ...pageOf('', '1'), attempt: flakyCalls });
    });

    app.get(`${P}/suggest`, async (req, res) => {
      if (await simulate(req, res)) return;
      const q = first(req.query.q).trim();
      // One-letter searches answer slowly, so a later, longer search can finish first.
      await sleep(q.length === 1 ? 600 : 30);
      const lower = q.toLowerCase();
      const suggestions = q
        ? PRODUCTS.map((p) => p.name).filter((n) => n.toLowerCase().split(' ').some((w) => w.startsWith(lower)) || n.toLowerCase().startsWith(lower)).slice(0, 5)
        : [];
      res.json({ q, suggestions });
    });

    const check = (b: Record<string, unknown>) => {
      const errors: Record<string, string> = {};
      if (typeof b.name !== 'string' || !b.name.trim()) errors.name = 'Name is required';
      const pid = b.productId;
      if (typeof pid !== 'number' || !Number.isInteger(pid) || pid < 1 || pid > PRODUCTS.length) errors.productId = 'Choose a product';
      const qty = b.quantity;
      if (typeof qty !== 'number' || !Number.isInteger(qty) || qty < 1 || qty > 10) errors.quantity = 'Quantity must be a whole number from 1 to 10';
      return errors;
    };
    app.post(`${P}/orders`, async (req, res) => {
      if (await simulate(req, res)) return;
      const body = (req.body ?? {}) as Record<string, unknown>;
      const errors = check(body);
      if (Object.keys(errors).length) {
        res.status(400).json({ errors });
        return;
      }
      await sleep(first(req.query.delay) === 'slow' ? 800 : 0);
      const order = { id: `ORD-${1001 + orders.length}`, name: (body.name as string).trim(), productId: body.productId as number, quantity: body.quantity as number };
      orders.push(order);
      res.status(201).json(order);
    });
    app.get(`${P}/orders`, (_req, res) => {
      res.json({ count: orders.length, orders });
    });

    app.get(`${P}/profile`, async (req, res) => {
      if (await simulate(req, res)) return;
      res.json({ id: 7, name: 'Sam Rivers', email: 'sam.rivers@example.test', plan: 'Free' });
    });
    app.get(`${P}/avatar.svg`, (_req, res) => {
      res
        .type('image/svg+xml')
        .send('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="48" fill="#1f6feb"/><text x="48" y="60" font-size="36" text-anchor="middle" fill="#fff" font-family="sans-serif">SR</text></svg>');
    });
    app.post(`${P}/analytics`, (_req, res) => {
      analytics += 1;
      res.status(204).end();
    });
    app.get(`${P}/analytics`, (_req, res) => {
      res.json({ count: analytics });
    });

    app.get(`${P}/cached`, (req, res) => {
      const revalidate = first(req.query.mode) === 'revalidate';
      const etag = '"net-lab-v1"';
      res.set('ETag', etag);
      res.set('Cache-Control', revalidate ? 'no-cache' : 'public, max-age=60');
      if (req.headers['if-none-match'] === etag) {
        cacheStats.notModified += 1;
        res.status(304).end();
        return;
      }
      cacheStats.served += 1;
      res.json({ message: 'Hello from the cache lab', version: 1 });
    });
    app.get(`${P}/cached-stats`, (_req, res) => {
      res.json(cacheStats);
    });

    app.get(`${P}/settings`, (_req, res) => {
      res.cookie('lab_session', 'demo-session-123', { httpOnly: true, path: '/' });
      res.json({ theme: 'light', language: 'en', notifications: true, apiKey: 'demo-key-123456' });
    });

    app.get(`${P}/sw-data`, (_req, res) => {
      res.json({ message: 'Hello from the network', servedBy: 'network' });
    });

    app.get(`${P}/events`, (req, res) => {
      const count = Math.min(Math.max(1, Number(first(req.query.count)) || 3), 10);
      res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
      res.flushHeaders();
      let n = 0;
      const t = setInterval(() => {
        n += 1;
        if (n > count) {
          res.write('event: done\ndata: finished\n\n');
          clearInterval(t);
          res.end();
          return;
        }
        res.write(`data: update ${n}\n\n`);
      }, 150);
      req.on('close', () => clearInterval(t));
    });

    app.options(`${P}/cors`, (req, res) => {
      const origin = req.headers.origin;
      if (first(req.query.allow) === '1' && origin) {
        res.set({
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Headers': 'x-lab-token',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
        });
      }
      res.status(204).end();
    });
    app.get(`${P}/cors`, (req, res) => {
      const origin = req.headers.origin;
      if (first(req.query.allow) === '1' && origin) res.set('Access-Control-Allow-Origin', origin);
      res.json({ message: 'Hello across origins', seenOrigin: origin ?? null });
    });

    app.use(P, (_req, res) => {
      res.status(404).json({ error: 'Not found' });
    });
  },
};
