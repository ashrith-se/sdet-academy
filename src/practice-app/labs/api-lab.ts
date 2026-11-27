import { createHash, randomUUID } from 'node:crypto';
import type { Express, NextFunction, Request, Response } from 'express';
import express from 'express';
import type { LabContext, LabModule } from './index.js';

/** Synthetic REST API for Stage 18 (API Testing Academy). Contract: docs/LAB_CONTRACT_API.md. */

type Status = 'open' | 'closed' | 'in_progress';
type Priority = 'low' | 'medium' | 'high';
interface Ticket {
  id: number;
  title: string;
  status: Status;
  priority: Priority;
  ownerEmail: string;
  createdAt: string;
  tags: string[];
}
interface Rec {
  ticket: Ticket;
  seeded: boolean;
}
type Who = { email: string; role: 'user' | 'admin' };

const STATUSES: Status[] = ['open', 'closed', 'in_progress'];
const PRIORITIES: Priority[] = ['low', 'medium', 'high'];
const PRIORITY_RANK: Record<Priority, number> = { low: 1, medium: 2, high: 3 };
const FIRST_NEW_ID = 3001;
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 30_000;
const API_KEY = 'academy-demo-key';
const BASIC_USER = 'demo';
const BASIC_PASS = 'demo-pass';
const SLOW_MS = 1500;

const USER = 'user@example.test';
const ADMIN = 'admin@example.test';

function seed(): Rec[] {
  const t = (id: number, title: string, status: Status, priority: Priority, ownerEmail: string, day: string, tags: string[]): Rec => ({
    seeded: true,
    ticket: { id, title, status, priority, ownerEmail, createdAt: `2026-01-${day}T09:00:00.000Z`, tags },
  });
  return [
    t(1001, 'Cannot reset password', 'open', 'high', USER, '05', ['account', 'login']),
    t(1002, 'Invoice shows wrong total', 'in_progress', 'medium', USER, '06', ['billing']),
    t(1003, 'Update shipping address', 'closed', 'low', USER, '07', ['account']),
    t(1004, 'Browser crashes on checkout', 'open', 'high', USER, '08', ['bug', 'checkout']),
    t(1005, 'Request dark mode', 'open', 'low', USER, '09', ['feature']),
    t(1006, 'Slow search results', 'in_progress', 'medium', USER, '10', ['performance']),
    t(2001, 'Quarterly access review', 'open', 'medium', ADMIN, '11', ['audit']),
    t(2002, 'Rotate API keys', 'in_progress', 'high', ADMIN, '12', ['security']),
    t(2003, 'Close old tickets', 'closed', 'low', ADMIN, '13', ['housekeeping']),
  ];
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export const apiLab: LabModule = {
  mutants: {
    'api-list-ignores-page': 'The tickets list ignores the page number and always returns the first page.',
    'api-create-returns-200': 'Creating a ticket answers 200 instead of 201.',
    'api-create-missing-location': 'Creating a ticket does not send the Location header.',
    'api-validation-missing': 'Creating a ticket accepts an empty or missing title.',
    'api-foreign-ticket-readable': 'A normal user can read another user\'s ticket instead of getting 403.',
    'api-delete-not-deleted': 'DELETE answers 204 but the ticket is still there.',
    'api-delete-foreign-allowed': 'A normal user can delete another user\'s ticket instead of getting 403.',
    'api-patch-overwrites': 'PATCH resets the fields that were not sent (status, priority, tags) to defaults.',
    'api-unauth-allowed': 'Requests with no token are accepted as the normal user instead of getting 401.',
    'api-wrong-total': 'The list "total" is one more than the real number of matching tickets.',
    'api-status-filter-ignored': 'The status filter on the tickets list is ignored.',
    'api-error-shape-changed': 'Error bodies use the field "message" instead of "error".',
    'api-slow': 'The tickets list takes 1.5 seconds to answer.',
    'api-rate-limit-missing': 'The rate-limited endpoint never answers 429.',
  },

  register(app: Express, ctx: LabContext) {
    let recs: Rec[] = seed();
    let nextId = FIRST_NEW_ID;
    let lastTime = 0;
    let idem = new Map<string, number>(); // `${email}|${key}` -> ticket id
    let rate = { count: 0, windowStart: 0 };

    ctx.onReset(() => {
      recs = seed();
      nextId = FIRST_NEW_ID;
      lastTime = 0;
      idem = new Map();
      rate = { count: 0, windowStart: 0 };
    });

    const router = express.Router();

    // ---- helpers ----
    const fail = (req: Request, res: Response, status: number, error: string, code: string, extra: Record<string, unknown> = {}) => {
      const key = ctx.mutants(req).has('api-error-shape-changed') ? 'message' : 'error';
      res.status(status).json({ [key]: error, code, ...extra });
    };
    const who = (req: Request, res: Response): Who | undefined => {
      const id = ctx.identify(req);
      if (id) return id;
      if (ctx.mutants(req).has('api-unauth-allowed')) return { email: USER, role: 'user' };
      res.setHeader('WWW-Authenticate', 'Bearer');
      fail(req, res, 401, 'Unauthorized', 'UNAUTHORIZED');
      return undefined;
    };
    const find = (idText: string) => (/^\d+$/.test(idText) ? recs.find((r) => r.ticket.id === Number(idText)) : undefined);
    const notFound = (req: Request, res: Response) => fail(req, res, 404, 'Ticket not found', 'TICKET_NOT_FOUND');
    const forbidden = (req: Request, res: Response) => fail(req, res, 403, 'Forbidden', 'FORBIDDEN');
    const etagOf = (t: Ticket) => `"${createHash('sha1').update(JSON.stringify(t)).digest('hex').slice(0, 16)}"`;
    const now = () => {
      lastTime = Math.max(Date.now(), lastTime + 1);
      return new Date(lastTime).toISOString();
    };
    const bodyOf = (req: Request, res: Response): Record<string, unknown> | undefined => {
      const ct = req.headers['content-type'];
      if (ct && !/json/i.test(ct)) {
        fail(req, res, 415, 'Send the body as application/json', 'UNSUPPORTED_MEDIA_TYPE');
        return undefined;
      }
      if (!isObj(req.body)) {
        fail(req, res, 400, 'The body must be a JSON object', 'INVALID_BODY');
        return undefined;
      }
      return req.body;
    };

    type Fields = Record<string, string>;
    function validate(req: Request, body: Record<string, unknown>, mode: 'create' | 'put' | 'patch') {
      const fields: Fields = {};
      const out: Partial<Ticket> = {};
      const skipTitle = ctx.mutants(req).has('api-validation-missing') && mode === 'create';
      const need = mode !== 'patch';
      if ('title' in body || (need && !skipTitle)) {
        const v = body.title;
        if (typeof v !== 'string') {
          if (skipTitle) out.title = '';
          else fields.title = 'Title is required and must be text';
        } else {
          const s = v.trim();
          if (skipTitle) out.title = s;
          else if (s.length < 3 || s.length > 80) fields.title = 'Title must be 3 to 80 characters long';
          else out.title = s;
        }
      } else if (skipTitle) out.title = '';
      if ('status' in body || mode === 'put') {
        if (typeof body.status === 'string' && (STATUSES as string[]).includes(body.status)) out.status = body.status as Status;
        else fields.status = 'Status must be open, in_progress or closed';
      }
      if ('priority' in body || mode === 'put') {
        if (typeof body.priority === 'string' && (PRIORITIES as string[]).includes(body.priority)) out.priority = body.priority as Priority;
        else fields.priority = 'Priority must be low, medium or high';
      }
      if ('tags' in body || mode === 'put') {
        const v = body.tags;
        if (Array.isArray(v) && v.length <= 5 && v.every((x) => typeof x === 'string' && x.length >= 1 && x.length <= 20)) out.tags = [...(v as string[])];
        else fields.tags = 'Tags must be a list of at most 5 texts, each 1 to 20 characters long';
      }
      return { fields, out };
    }
    const invalid = (req: Request, res: Response, fields: Fields) =>
      fail(req, res, 422, 'Validation failed', 'VALIDATION_ERROR', { fields });
    const duplicate = (owner: string, title: string, exceptId?: number) =>
      recs.some((r) => r.ticket.ownerEmail === owner && r.ticket.id !== exceptId && r.ticket.title.toLowerCase() === title.toLowerCase());
    const dupFail = (req: Request, res: Response) =>
      fail(req, res, 409, 'You already have a ticket with this title', 'DUPLICATE_TITLE', { fields: { title: 'Title already used' } });

    // ---- every /api/v1 response ----
    router.use((req, res, next) => {
      const sent = req.headers['x-request-id'];
      const id = typeof sent === 'string' && /^[\w.-]{1,64}$/.test(sent) ? sent : randomUUID();
      res.setHeader('X-Request-Id', id);
      next();
    });

    // ---- public and auth demos ----
    router.get('/public/status', (_req, res) => {
      res.json({ status: 'ok', version: '1.0' });
    });
    router.get('/auth-demo/api-key', (req, res) => {
      if (req.headers['x-api-key'] !== API_KEY) return fail(req, res, 401, 'Invalid or missing API key', 'INVALID_API_KEY');
      res.json({ ok: true, method: 'api-key' });
    });
    router.get('/auth-demo/basic', (req, res) => {
      const m = /^Basic (.+)$/.exec(req.headers.authorization ?? '');
      const decoded = m ? Buffer.from(m[1] ?? '', 'base64').toString('utf8') : '';
      if (decoded !== `${BASIC_USER}:${BASIC_PASS}`) {
        res.setHeader('WWW-Authenticate', 'Basic realm="academy"');
        return fail(req, res, 401, 'Invalid or missing credentials', 'INVALID_CREDENTIALS');
      }
      res.json({ ok: true, method: 'basic', user: BASIC_USER });
    });

    // ---- rate limit ----
    router.get('/rate-limited', (req, res) => {
      const t = Date.now();
      if (rate.count === 0 || t - rate.windowStart >= RATE_WINDOW_MS) rate = { count: 0, windowStart: t };
      rate.count += 1;
      res.setHeader('X-RateLimit-Limit', String(RATE_LIMIT));
      if (rate.count > RATE_LIMIT && !ctx.mutants(req).has('api-rate-limit-missing')) {
        const wait = Math.max(1, Math.ceil((rate.windowStart + RATE_WINDOW_MS - t) / 1000));
        res.setHeader('Retry-After', String(wait));
        res.setHeader('X-RateLimit-Remaining', '0');
        return fail(req, res, 429, 'Too many requests', 'RATE_LIMITED', { retryAfterSeconds: wait });
      }
      res.setHeader('X-RateLimit-Remaining', String(Math.max(0, RATE_LIMIT - rate.count)));
      res.json({ ok: true, call: rate.count, remaining: Math.max(0, RATE_LIMIT - rate.count) });
    });
    router.post('/rate-limited/reset', (_req, res) => {
      rate = { count: 0, windowStart: 0 };
      res.json({ ok: true });
    });

    // ---- tickets: list ----
    router.get('/tickets', async (req, res) => {
      const me = who(req, res);
      if (!me) return;
      const m = ctx.mutants(req);
      const q = req.query as Record<string, unknown>;
      const fields: Fields = {};
      const str = (k: string) => (typeof q[k] === 'string' ? (q[k] as string) : undefined);
      const intParam = (k: string, def: number, min: number, max: number) => {
        if (q[k] === undefined) return def;
        const s = str(k);
        if (s === undefined || !/^\d+$/.test(s) || Number(s) < min || Number(s) > max) {
          fields[k] = `${k} must be a whole number from ${min} to ${max}`;
          return def;
        }
        return Number(s);
      };
      const page = intParam('page', 1, 1, 100000);
      const pageSize = intParam('pageSize', 10, 1, 50);
      const status = str('status');
      const priority = str('priority');
      const sort = str('sort') ?? 'createdAt';
      const order = str('order') ?? 'asc';
      if (q.status !== undefined && !(status && (STATUSES as string[]).includes(status))) fields.status = 'status must be open, in_progress or closed';
      if (q.priority !== undefined && !(priority && (PRIORITIES as string[]).includes(priority))) fields.priority = 'priority must be low, medium or high';
      if (!['createdAt', 'priority'].includes(sort)) fields.sort = 'sort must be createdAt or priority';
      if (!['asc', 'desc'].includes(order)) fields.order = 'order must be asc or desc';
      if (Object.keys(fields).length) return fail(req, res, 400, 'Invalid query', 'INVALID_QUERY', { fields });
      const text = (str('q') ?? '').trim().toLowerCase();

      if (m.has('api-slow')) await sleep(SLOW_MS);

      let list = recs.map((r) => r.ticket).filter((t) => me.role === 'admin' || t.ownerEmail === me.email);
      if (status && !m.has('api-status-filter-ignored')) list = list.filter((t) => t.status === status);
      if (priority) list = list.filter((t) => t.priority === priority);
      if (text) list = list.filter((t) => t.title.toLowerCase().includes(text) || t.tags.some((g) => g.toLowerCase().includes(text)));
      const dir = order === 'desc' ? -1 : 1;
      list.sort((a, b) => {
        const primary = sort === 'priority' ? PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] : a.createdAt.localeCompare(b.createdAt);
        return primary * dir || a.id - b.id;
      });
      const total = list.length;
      const effectivePage = m.has('api-list-ignores-page') ? 1 : page;
      const items = list.slice((effectivePage - 1) * pageSize, effectivePage * pageSize);
      const lastPage = Math.max(1, Math.ceil(total / pageSize));
      const link = (p: number, rel: string) => {
        const u = new URLSearchParams();
        for (const [k, v] of Object.entries(q)) if (typeof v === 'string' && k !== 'page' && k !== 'pageSize') u.set(k, v);
        u.set('page', String(p));
        u.set('pageSize', String(pageSize));
        return `</api/v1/tickets?${u.toString()}>; rel="${rel}"`;
      };
      const links = [link(1, 'first')];
      if (page > 1) links.push(link(page - 1, 'prev'));
      if (page < lastPage) links.push(link(page + 1, 'next'));
      links.push(link(lastPage, 'last'));
      res.setHeader('Link', links.join(', '));
      res.setHeader('X-Total-Count', String(total));
      res.json({ items, total: m.has('api-wrong-total') ? total + 1 : total, page, pageSize });
    });

    // ---- tickets: create ----
    router.post('/tickets', (req, res) => {
      const me = who(req, res);
      if (!me) return;
      const body = bodyOf(req, res);
      if (!body) return;
      const m = ctx.mutants(req);
      const keyHeader = req.headers['idempotency-key'];
      const key = typeof keyHeader === 'string' && keyHeader ? `${me.email}|${keyHeader}` : undefined;
      if (key) {
        const prev = recs.find((r) => r.ticket.id === idem.get(key));
        if (prev) {
          res.setHeader('Idempotent-Replayed', 'true');
          res.setHeader('Location', `/api/v1/tickets/${prev.ticket.id}`);
          return void res.status(200).json(prev.ticket);
        }
      }
      const { fields, out } = validate(req, body, 'create');
      if (Object.keys(fields).length) return invalid(req, res, fields);
      const title = out.title ?? '';
      if (!m.has('api-validation-missing') && duplicate(me.email, title)) return dupFail(req, res);
      const ticket: Ticket = {
        id: nextId++,
        title,
        status: out.status ?? 'open',
        priority: out.priority ?? 'medium',
        ownerEmail: me.email,
        createdAt: now(),
        tags: out.tags ?? [],
      };
      recs.push({ ticket, seeded: false });
      if (key) idem.set(key, ticket.id);
      if (!m.has('api-create-missing-location')) res.setHeader('Location', `/api/v1/tickets/${ticket.id}`);
      res.status(m.has('api-create-returns-200') ? 200 : 201).json(ticket);
    });

    // ---- tickets: one ----
    router.get('/tickets/:id', (req, res) => {
      const me = who(req, res);
      if (!me) return;
      const rec = find(String(req.params.id));
      if (!rec) return notFound(req, res);
      if (rec.ticket.ownerEmail !== me.email && me.role !== 'admin' && !ctx.mutants(req).has('api-foreign-ticket-readable')) return forbidden(req, res);
      const etag = etagOf(rec.ticket);
      res.setHeader('ETag', etag);
      res.setHeader('Cache-Control', 'no-cache');
      const inm = req.headers['if-none-match'];
      if (typeof inm === 'string' && inm.split(',').some((v) => v.trim().replace(/^W\//, '') === etag)) return void res.status(304).end();
      res.json(rec.ticket);
    });

    const change = (mode: 'put' | 'patch') => (req: Request, res: Response) => {
      const me = who(req, res);
      if (!me) return;
      const rec = find(String(req.params.id));
      if (!rec) return notFound(req, res);
      if (rec.ticket.ownerEmail !== me.email && me.role !== 'admin') return forbidden(req, res);
      const body = bodyOf(req, res);
      if (!body) return;
      const { fields, out } = validate(req, body, mode);
      if (mode === 'patch' && !['title', 'status', 'priority', 'tags'].some((k) => k in body)) {
        fields.body = 'Send at least one of title, status, priority or tags';
      }
      if (Object.keys(fields).length) return invalid(req, res, fields);
      if (out.title !== undefined && duplicate(rec.ticket.ownerEmail, out.title, rec.ticket.id)) return dupFail(req, res);
      const t = rec.ticket;
      if (mode === 'put') {
        Object.assign(t, { title: out.title, status: out.status, priority: out.priority, tags: out.tags });
      } else if (ctx.mutants(req).has('api-patch-overwrites')) {
        Object.assign(t, { title: out.title ?? t.title, status: out.status ?? 'open', priority: out.priority ?? 'medium', tags: out.tags ?? [] });
      } else {
        Object.assign(t, out);
      }
      res.json(t);
    };
    router.put('/tickets/:id', change('put'));
    router.patch('/tickets/:id', change('patch'));

    router.delete('/tickets/:id', (req, res) => {
      const me = who(req, res);
      if (!me) return;
      const rec = find(String(req.params.id));
      if (!rec) return notFound(req, res);
      const m = ctx.mutants(req);
      if (rec.ticket.ownerEmail !== me.email && me.role !== 'admin' && !m.has('api-delete-foreign-allowed')) return forbidden(req, res);
      if (!m.has('api-delete-not-deleted')) recs = recs.filter((r) => r !== rec);
      res.status(204).end();
    });

    // ---- cleanup helper ----
    router.post('/test-support/reset-my-tickets', (req, res) => {
      const me = who(req, res);
      if (!me) return;
      const before = recs.length;
      recs = recs.filter((r) => r.seeded || r.ticket.ownerEmail !== me.email);
      res.json({ deleted: before - recs.length });
    });

    // ---- unknown routes and body errors, JSON only ----
    router.use((req, res) => fail(req, res, 404, 'Not found', 'NOT_FOUND'));
    app.use('/api/v1', router);
    app.use('/api/v1', (err: { status?: number; type?: string }, req: Request, res: Response, _next: NextFunction) => {
      if (!res.getHeader('X-Request-Id')) res.setHeader('X-Request-Id', randomUUID());
      if (err?.type === 'entity.too.large') return fail(req, res, 413, 'Body too large', 'BODY_TOO_LARGE');
      if (err?.type === 'entity.parse.failed') return fail(req, res, 400, 'The body is not valid JSON', 'INVALID_JSON');
      fail(req, res, err?.status && err.status >= 400 && err.status < 500 ? err.status : 500, 'Request failed', 'REQUEST_FAILED');
    });
  },
};
