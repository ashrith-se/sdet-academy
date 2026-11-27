import type { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import type { LabModule } from './index.js';

/**
 * Stage 8 Interactive Elements Lab, second half.
 * Pages are static files in ../public (lab-tables, lab-menus, lab-shadow-svg-canvas,
 * lab-rich-drag, lab-dynamic, lab-workflow, lab-pay-window, lab-card-frame).
 * This module owns the data APIs and the per-session workflow state.
 */

const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');

const PEOPLE: ReadonlyArray<readonly [string, string, string, number]> = [
  ['Ada Lovelace', 'London', 'Engineer', 36],
  ['Grace Hopper', 'New York', 'Admiral', 85],
  ['Alan Turing', 'London', 'Researcher', 41],
  ['Katherine Johnson', 'Hampton', 'Mathematician', 101],
  ['Linus Torvalds', 'Portland', 'Engineer', 55],
  ['Margaret Hamilton', 'Boston', 'Engineer', 88],
  ['Dennis Ritchie', 'New Jersey', 'Researcher', 70],
  ['Barbara Liskov', 'Los Angeles', 'Professor', 86],
  ['Tim Berners-Lee', 'London', 'Inventor', 71],
  ['Radia Perlman', 'Portsmouth', 'Engineer', 73],
  ['Donald Knuth', 'Milwaukee', 'Professor', 87],
  ['Frances Allen', 'Peru', 'Researcher', 88],
  ['Ken Thompson', 'New Orleans', 'Engineer', 82],
  ['Hedy Lamarr', 'Vienna', 'Inventor', 85],
  ['Edsger Dijkstra', 'Rotterdam', 'Professor', 72],
  ['Annie Easley', 'Birmingham', 'Mathematician', 78],
  ['Guido van Rossum', 'Haarlem', 'Engineer', 69],
  ['Sophie Wilson', 'Leeds', 'Engineer', 66],
  ['Brian Kernighan', 'Toronto', 'Professor', 83],
  ['Joan Clarke', 'London', 'Researcher', 94],
  ['Bjarne Stroustrup', 'Aarhus', 'Professor', 74],
  ['Mary Jackson', 'Hampton', 'Engineer', 76],
  ['James Gosling', 'Calgary', 'Engineer', 70],
  ['Evelyn Boyd Granville', 'Washington', 'Mathematician', 99],
  ['Yukihiro Matsumoto', 'Osaka', 'Engineer', 61],
];

interface Person { id: number; name: string; email: string; city: string; role: string; age: number }

const ROWS: Person[] = PEOPLE.map(([name, city, role, age], i) => ({
  id: i + 1,
  name,
  email: `${name.toLowerCase().replace(/[^a-z ]/g, '').replace(/ +/g, '.')}@example.test`,
  city,
  role,
  age,
}));

const PAGE_SIZE = 5;
const FEED_TOTAL = 50;
const FEED_PAGE = 10;
const SORT_FIELDS = new Set(['id', 'name', 'city', 'role', 'age']);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface Session { counter: number; pending?: string; confirmed?: string }

const COOKIE = 'labwf';

function cookieOf(req: Pick<Request, 'headers'>, name: string): string | undefined {
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return undefined;
}

export const elementsB: LabModule = {
  mutants: {
    'lab-table-sort-reversed': 'Tables: sorting ascending actually sorts descending (and the other way round).',
    'lab-table-delete-wrong-row': 'Tables: the Delete button removes the neighbouring row, not its own row.',
    'lab-table-select-all-misses-last': 'Tables: "Select all rows" leaves the last row on the page unchecked.',
    'lab-menu-submenu-no-hover': 'Menus: the nested submenu does not open when you hover over its parent item.',
    'lab-tabs-panel-not-switching': 'Menus: clicking a tab marks it selected but the panel does not change.',
    'lab-shadow-button-dead': 'Shadow DOM: the Greet button inside the custom element does nothing.',
    'lab-rich-bold-dead': 'Rich text: the Bold button does nothing.',
    'lab-drag-wrong-drop': 'Drag and drop: a dropped list item always lands at the end of the list.',
    'lab-scroll-stops-page2': 'Dynamic: the infinite scroll feed stops after the second page of items.',
    'lab-pay-no-confirm': 'Workflow: the payment window closes after paying but never tells the main page.',
  },

  register(app, ctx) {
    const sessions = new Map<string, Session>();
    ctx.onReset(() => sessions.clear());

    // ---- Tables ----
    app.get('/api/lab/people', async (req, res) => {
      await sleep(150);
      const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
      const rawSort = typeof req.query.sort === 'string' ? req.query.sort : '';
      let desc = rawSort.startsWith('-');
      const field = rawSort.replace(/^-/, '');
      const sortable = SORT_FIELDS.has(field) ? field : 'id';
      if (rawSort && ctx.mutants(req).has('lab-table-sort-reversed')) desc = !desc;
      let rows = ROWS.filter((r) => !q || [r.name, r.email, r.city, r.role].some((v) => v.toLowerCase().includes(q)));
      rows = [...rows].sort((a, b) => {
        const x = a[sortable as keyof Person];
        const y = b[sortable as keyof Person];
        const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
        return (desc ? -c : c) || a.id - b.id;
      });
      const total = rows.length;
      const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
      const wanted = Number.parseInt(String(req.query.page ?? '1'), 10);
      const page = Math.min(Math.max(Number.isFinite(wanted) ? wanted : 1, 1), totalPages);
      res.json({ rows: rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), page, pageSize: PAGE_SIZE, total, totalPages });
    });

    // ---- Infinite scroll feed ----
    app.get('/api/lab/feed', async (req, res) => {
      const cursor = typeof req.query.cursor === 'string' && req.query.cursor !== '' ? req.query.cursor : '0';
      if (!/^\d+$/.test(cursor) || Number(cursor) >= FEED_TOTAL) {
        res.status(400).json({ error: 'Bad cursor' });
        return;
      }
      await sleep(150);
      const start = Number(cursor);
      const items = Array.from({ length: FEED_PAGE }, (_, i) => ({ id: start + i + 1, title: `Feed item ${start + i + 1}` }));
      let next: string | null = start + FEED_PAGE < FEED_TOTAL ? String(start + FEED_PAGE) : null;
      if (cursor === '10' && ctx.mutants(req).has('lab-scroll-stops-page2')) next = null;
      res.json({ items, nextCursor: next });
    });

    // ---- Workflow: popup + iframe + per-cookie session ----
    const sessionFor = (req: Request, res: Response): Session => {
      let sid = cookieOf(req, COOKIE);
      if (!sid || !sessions.has(sid)) {
        sid = randomUUID();
        sessions.set(sid, { counter: 1000 });
        res.append('Set-Cookie', `${COOKIE}=${sid}; Path=/; HttpOnly; SameSite=Lax`);
      }
      return sessions.get(sid)!;
    };

    app.get('/lab-workflow.html', (req, res) => {
      sessionFor(req, res);
      res.sendFile(path.join(publicDir, 'lab-workflow.html'));
    });

    app.get('/api/lab/workflow/state', (req, res) => {
      const s = sessionFor(req, res);
      res.json({ confirmed: s.confirmed ?? null });
    });

    app.post('/api/lab/workflow/pay', (req, res) => {
      const s = sessionFor(req, res);
      const card = typeof req.body?.card === 'string' ? req.body.card.replace(/\s+/g, '') : '';
      if (card !== '4242424242424242') {
        res.status(402).json({ error: 'The card was declined. Use the test card 4242 4242 4242 4242.' });
        return;
      }
      s.counter += 1;
      s.pending = `ORD-${s.counter}`;
      res.json({ orderId: s.pending });
    });

    app.post('/api/lab/workflow/confirm', (req, res) => {
      const s = sessionFor(req, res);
      if (!s.pending || req.body?.orderId !== s.pending) {
        res.status(409).json({ error: 'No matching payment' });
        return;
      }
      s.confirmed = s.pending;
      res.json({ confirmed: s.confirmed });
    });
  },
};
