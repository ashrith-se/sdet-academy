import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { MUTANTS, activeMutants } from './mutants.js';
import { PRODUCTS } from './products.js';
import { LABS } from './labs/index.js';
import { localHostOnly } from '../server/security.js';

const USERS: Record<string, { password: string; role: 'user' | 'admin' }> = {
  'user@example.test': { password: 'Password123!', role: 'user' },
  'admin@example.test': { password: 'Admin123!', role: 'admin' },
};
const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');

interface Order {
  id: string;
  email: string;
  items: Array<{ productId: number; name: string; qty: number; price: number }>;
  total: number;
  status: string;
  date: string;
}

function sessionCookie(req: Pick<Request, 'headers'>): string | undefined {
  return /(?:^|;\s*)session=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
}

export async function startPracticeApp(
  opts: { port?: number; host?: string } = {},
): Promise<{ close(): Promise<void>; url: string }> {
  const host = opts.host ?? '127.0.0.1';
  // in-memory state, cleared by POST /__reset
  let tokens = new Map<string, string>(); // token -> email
  let carts = new Map<string, Map<number, number>>(); // token -> productId -> qty
  let orders: Order[] = [];

  const app = express();
  app.disable('x-powered-by');
  app.use(localHostOnly); // DNS-rebinding protection: only answer requests addressed to 127.0.0.1 or localhost
  app.use(express.json({ limit: '50kb' }));
  app.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  const auth = (req: Request, res: Response, next: NextFunction) => {
    const m = /^Bearer (.+)$/.exec(req.headers.authorization ?? '');
    const token = m?.[1] ?? sessionCookie(req);
    const email = token ? tokens.get(token) : undefined;
    if (!token || !email) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    res.locals.token = token;
    res.locals.email = email;
    res.locals.role = USERS[email]?.role ?? 'user';
    next();
  };

  const cartView = (req: Request, token: string) => {
    const cart = carts.get(token) ?? new Map<number, number>();
    const items = [...cart].flatMap(([productId, qty]) => {
      const p = PRODUCTS.find((x) => x.id === productId);
      return p ? [{ productId, name: p.name, price: p.price, qty }] : [];
    });
    const real = items.reduce((n, i) => n + i.qty, 0);
    const count = activeMutants(req).has('cart-count-wrong') ? real + 1 : real;
    const total = Math.round(items.reduce((s, i) => s + i.price * i.qty, 0) * 100) / 100;
    return { items, count, total };
  };

  app.get('/health', (_req, res) => {
    res.json({ ok: true, app: 'practice-app' });
  });
  app.get('/api/flags', (req, res) => {
    res.json({ mutants: [...activeMutants(req)] });
  });
  app.get('/api/mutants', (_req, res) => {
    res.json(MUTANTS);
  });

  const resets: Array<() => void> = [];
  app.post('/__reset', (_req, res) => {
    tokens = new Map();
    carts = new Map();
    orders = [];
    for (const fn of resets) fn();
    res.json({ ok: true });
  });

  app.post('/api/login', (req, res) => {
    const body = (req.body ?? {}) as { email?: unknown; password?: unknown };
    const email = typeof body.email === 'string' ? body.email : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const m = activeMutants(req);
    const user = Object.hasOwn(USERS, email) ? USERS[email] : undefined;
    const okPassword = user && (m.has('login-accepts-any-password') ? password.length > 0 : password === user.password);
    if (!user || !okPassword) {
      res.status(401).json({ error: m.has('login-wrong-error-text') ? 'Something went wrong' : 'Invalid email or password' });
      return;
    }
    const token = randomUUID();
    tokens.set(token, email);
    res.setHeader('Set-Cookie', `session=${token}; Path=/; HttpOnly; SameSite=Lax`);
    res.json({ token });
  });

  app.get('/api/me', auth, (_req, res) => {
    res.json({ email: res.locals.email as string, role: res.locals.role as string });
  });
  app.post('/api/logout', (req, res) => {
    const token = sessionCookie(req) ?? /^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1];
    if (token && !activeMutants(req).has('logout-keeps-session')) tokens.delete(token);
    res.setHeader('Set-Cookie', 'session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
    res.json({ ok: true });
  });
  app.get('/api/admin/users', auth, (req, res) => {
    if (res.locals.role !== 'admin' && !activeMutants(req).has('admin-open-to-all')) {
      res.status(403).json({ error: 'Admins only' });
      return;
    }
    res.json({ users: Object.entries(USERS).map(([email, u]) => ({ email, role: u.role })) });
  });
  app.post('/api/signup', (req, res) => {
    const b = (req.body ?? {}) as Record<string, unknown>;
    const str = (k: string) => (typeof b[k] === 'string' ? (b[k] as string).trim() : '');
    const errors: Record<string, string> = {};
    if (!activeMutants(req).has('signup-no-validation')) {
      if (!str('name')) errors.name = 'Name is required';
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(str('email'))) errors.email = 'Enter a valid email';
      if (b.terms !== true) errors.terms = 'You must accept the terms';
    }
    if (Object.keys(errors).length > 0) {
      res.status(400).json({ errors });
      return;
    }
    res.status(201).json({ id: 'SIGN-' + randomUUID().slice(0, 6), name: str('name'), plan: str('plan') || 'free' });
  });
  app.get('/api/report', async (req, res) => {
    const m = activeMutants(req);
    const asked = Number.parseInt(String(req.query.ms ?? '1200'), 10);
    const ms = m.has('report-slow') ? 6000 : Math.min(10000, Math.max(0, Number.isNaN(asked) ? 1200 : asked));
    await new Promise((r) => setTimeout(r, ms));
    if (m.has('report-api-500')) {
      res.status(500).json({ error: 'Report service failed' });
      return;
    }
    res.json({ rows: [{ region: 'North', sales: 120 }, { region: 'South', sales: 80 }, { region: 'West', sales: 45 }] });
  });

  app.get('/api/products', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const page = Math.max(1, Number.parseInt(String(req.query.page ?? '1'), 10) || 1);
    const pageSize = Math.min(50, Math.max(1, Number.parseInt(String(req.query.pageSize ?? '10'), 10) || 10));
    let list = [...PRODUCTS];
    if (q && !activeMutants(req).has('shop-search-ignored')) list = list.filter((p) => p.name.toLowerCase().includes(q));
    if (category) list = list.filter((p) => p.category === category);
    res.json({ items: list.slice((page - 1) * pageSize, page * pageSize), total: list.length, page, pageSize });
  });
  app.get('/api/products/:id', (req, res) => {
    const p = PRODUCTS.find((x) => x.id === Number(req.params.id));
    if (!p) {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    res.json(p);
  });

  app.get('/api/cart', auth, (req, res) => {
    res.json(cartView(req, res.locals.token as string));
  });
  app.post('/api/cart', auth, (req, res) => {
    const body = (req.body ?? {}) as { productId?: unknown; qty?: unknown };
    const productId = Number(body.productId);
    const qty = body.qty === undefined ? 1 : Number(body.qty);
    if (!PRODUCTS.some((p) => p.id === productId) || !Number.isInteger(qty) || qty < 1 || qty > 99) {
      res.status(400).json({ error: 'Invalid product or quantity' });
      return;
    }
    const token = res.locals.token as string;
    const cart = carts.get(token) ?? new Map<number, number>();
    cart.set(productId, (cart.get(productId) ?? 0) + qty);
    carts.set(token, cart);
    res.status(201).json(cartView(req, token));
  });
  app.delete('/api/cart/:productId', auth, (req, res) => {
    const token = res.locals.token as string;
    carts.get(token)?.delete(Number(req.params.productId));
    res.json(cartView(req, token));
  });

  app.get('/api/orders', auth, (req, res) => {
    const bump = activeMutants(req).has('orders-wrong-total') ? 1 : 0;
    const mine = orders.filter((o) => o.email === res.locals.email).map((o) => ({ ...o, total: o.total + bump }));
    res.json({ orders: mine });
  });
  app.post('/api/orders', auth, (req, res) => {
    const token = res.locals.token as string;
    const view = cartView(req, token);
    if (view.items.length === 0) {
      res.status(400).json({ error: 'Cart is empty' });
      return;
    }
    const order: Order = {
      id: `ORD-${orders.length + 1001}`,
      email: res.locals.email as string,
      items: view.items,
      total: view.total,
      status: 'Placed',
      date: '2026-01-' + String((orders.length % 28) + 1).padStart(2, '0'),
    };
    orders.push(order);
    carts.delete(token);
    res.status(201).json(order);
  });

  for (const lab of LABS) lab.register(app, {
    mutants: activeMutants,
    identify: (req) => {
      const token = /^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1] ?? sessionCookie(req);
      const email = token ? tokens.get(token) : undefined;
      return email ? { email, role: USERS[email]?.role ?? 'user' } : undefined;
    }, onReset: (fn) => resets.push(fn) });

  app.use(express.static(publicDir, { extensions: ['html'], index: 'index.html' }));
  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  const server = await new Promise<Server>((resolve, reject) => {
    const s = app.listen(opts.port ?? 0, host, () => resolve(s));
    s.once('error', reject);
  });
  const port = (server.address() as AddressInfo).port;
  return {
    url: `http://${host}:${port}`,
    close: () =>
      new Promise<void>((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const app = await startPracticeApp({ port: Number(process.env.PRACTICE_PORT) || 4320 });
  console.log(`Practice app listening on ${app.url}`);
}
