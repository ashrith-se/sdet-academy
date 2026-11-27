import type { Express, NextFunction, Request, Response } from 'express';
import express from 'express';
import type { LabContext, LabModule } from './index.js';
import { type Clock, Sessions, clientJs, counterClock, fail, intQuery, isObj, pageHtml } from './project-common.js';

/**
 * Project 6: synthetic bank. Pages under /bank/*, REST under /api/bank/*.
 * Fake money only, kept as whole cents. Contract: docs/LAB_CONTRACT_BANK.md
 */

type Role = 'customer' | 'auditor';
interface User {
  email: string;
  password: string;
  name: string;
  role: Role;
}
interface Account {
  id: string;
  ownerEmail: string;
  name: string;
  type: 'checking' | 'savings';
  balanceCents: number;
}
interface Tx {
  id: string;
  accountId: string;
  type: 'debit' | 'credit';
  amountCents: number;
  balanceAfterCents: number;
  description: string;
  counterparty: string;
  at: string;
  transferId?: string;
}
interface Beneficiary {
  id: string;
  ownerEmail: string;
  name: string;
  accountNumber: string;
}
interface Transfer {
  id: string;
  ownerEmail: string;
  fromAccountId: string;
  toAccount: string;
  amountCents: number;
  note: string;
  status: 'pending' | 'completed';
  createdAt: string;
  completedAt?: string;
}
interface AuditEntry {
  id: number;
  at: string;
  actor: string;
  action: string;
  detail: string;
}

export const BANK_DAILY_LIMIT_CENTS = 500_000;
const START = '2026-03-02T09:00:00.000Z';
const PASSWORD = 'Bank123!';
const USERS: User[] = [
  { email: 'cust@example.test', password: PASSWORD, name: 'Casey Customer', role: 'customer' },
  { email: 'cust2@example.test', password: PASSWORD, name: 'Robin Second', role: 'customer' },
  { email: 'audit@example.test', password: PASSWORD, name: 'Alex Auditor', role: 'auditor' },
];

// [date, type, cents, description, counterparty] for ACC-1001, oldest first
const SEED_HISTORY: Array<[string, 'debit' | 'credit', number, string, string]> = [
  ['2026-01-05', 'credit', 250000, 'Salary January', 'Example Employer'],
  ['2026-01-08', 'debit', 12000, 'Groceries', 'Fresh Market'],
  ['2026-01-12', 'debit', 90000, 'Rent January', 'Rent Landlord'],
  ['2026-01-20', 'debit', 4550, 'Electricity', 'City Power'],
  ['2026-02-02', 'credit', 250000, 'Salary February', 'Example Employer'],
  ['2026-02-05', 'debit', 9800, 'Groceries', 'Fresh Market'],
  ['2026-02-10', 'debit', 90000, 'Rent February', 'Rent Landlord'],
  ['2026-02-14', 'debit', 6000, 'Dinner', 'Corner Cafe'],
  ['2026-02-18', 'credit', 15000, 'Refund', 'Gadget Shop'],
  ['2026-02-21', 'debit', 2500, 'Phone plan', 'Mobile Co'],
  ['2026-02-25', 'debit', 7525, 'Groceries', 'Fresh Market'],
  ['2026-02-28', 'credit', 20000, 'Gift', 'Sam Saver'],
];

const money = (c: number) => `${c < 0 ? '-' : ''}$${Math.floor(Math.abs(c) / 100)}.${String(Math.abs(c) % 100).padStart(2, '0')}`;

export function createBankLab(opts: { clock?: Clock } = {}): LabModule {
  const counter = counterClock(START);
  const clock: Clock = opts.clock ?? counter.now;
  return {
    mutants: {
      'bank-transfer-ignores-limit': 'The daily transfer limit of 5000.00 is not checked.',
      'bank-balance-not-debited': 'A confirmed transfer credits the receiver but does not take the money from the sender.',
      'bank-auditor-can-transfer': 'The auditor can create transfers instead of getting 403.',
      'bank-history-wrong-order': 'Transaction history shows the oldest entry first instead of the newest.',
      'bank-negative-amount-accepted': 'A transfer with a negative amount is accepted.',
      'bank-other-customer-account-visible': 'The accounts list also shows the accounts of other customers.',
      'bank-same-account-allowed': 'A transfer from an account to the same account is accepted.',
      'bank-audit-missing-entry': 'Confirmed transfers are not written to the audit log.',
      'bank-confirm-skipped': 'Creating a transfer moves the money at once, without the confirm step.',
    },

    register(app: Express, ctx: LabContext) {
      const sessions = new Sessions<User>('bank_session');
      let accounts: Account[] = [];
      let txs: Tx[] = [];
      let bens: Beneficiary[] = [];
      let transfers: Transfer[] = [];
      let audit: AuditEntry[] = [];
      let counters = { tx: 1, ben: 3, transfer: 1, audit: 1 };

      function seed() {
        accounts = [
          { id: 'ACC-1001', ownerEmail: 'cust@example.test', name: 'Everyday Checking', type: 'checking', balanceCents: 800_000 },
          { id: 'ACC-1002', ownerEmail: 'cust@example.test', name: 'Rainy Day Savings', type: 'savings', balanceCents: 1_500_000 },
          { id: 'ACC-2001', ownerEmail: 'cust2@example.test', name: 'Second Checking', type: 'checking', balanceCents: 300_000 },
        ];
        counters = { tx: 1, ben: 3, transfer: 1, audit: 1 };
        txs = [];
        const net = SEED_HISTORY.reduce((n, h) => n + (h[1] === 'credit' ? h[2] : -h[2]), 0);
        let run = 800_000 - net;
        for (const [date, type, cents, description, counterparty] of SEED_HISTORY) {
          run += type === 'credit' ? cents : -cents;
          txs.push({ id: `TX-${String(counters.tx++).padStart(4, '0')}`, accountId: 'ACC-1001', type, amountCents: cents, balanceAfterCents: run, description, counterparty, at: `${date}T10:00:00.000Z` });
        }
        txs.push({ id: `TX-${String(counters.tx++).padStart(4, '0')}`, accountId: 'ACC-1002', type: 'credit', amountCents: 1_500_000, balanceAfterCents: 1_500_000, description: 'Opening deposit', counterparty: 'Branch', at: '2026-01-02T10:00:00.000Z' });
        txs.push({ id: `TX-${String(counters.tx++).padStart(4, '0')}`, accountId: 'ACC-2001', type: 'credit', amountCents: 300_000, balanceAfterCents: 300_000, description: 'Opening deposit', counterparty: 'Branch', at: '2026-01-02T10:00:00.000Z' });
        bens = [
          { id: 'BEN-1', ownerEmail: 'cust@example.test', name: 'Sam Saver', accountNumber: 'ACC-2001' },
          { id: 'BEN-2', ownerEmail: 'cust@example.test', name: 'Rent Landlord', accountNumber: 'ACC-9001' },
        ];
        transfers = [];
        audit = [];
      }
      seed();
      ctx.onReset(() => {
        sessions.clear();
        counter.reset();
        seed();
      });

      const addAudit = (actor: string, action: string, detail: string) => {
        audit.push({ id: counters.audit++, at: clock().toISOString(), actor, action, detail });
      };
      const addTx = (a: Account, type: 'debit' | 'credit', amountCents: number, description: string, counterparty: string, transferId: string) => {
        txs.push({ id: `TX-${String(counters.tx++).padStart(4, '0')}`, accountId: a.id, type, amountCents, balanceAfterCents: a.balanceCents, description, counterparty, at: clock().toISOString(), transferId });
      };

      const router = express.Router();
      const who = (req: Request, res: Response): User | undefined => {
        const u = sessions.get(req);
        if (!u) {
          res.setHeader('WWW-Authenticate', 'Bearer');
          fail(res, 401, 'Unauthorized', 'UNAUTHORIZED');
        }
        return u;
      };
      const customer = (req: Request, res: Response): User | undefined => {
        const u = who(req, res);
        if (!u) return undefined;
        if (u.role !== 'customer') {
          fail(res, 403, 'Forbidden', 'FORBIDDEN');
          return undefined;
        }
        return u;
      };
      const body = (req: Request): Record<string, unknown> => (isObj(req.body) ? req.body : {});

      // ---- auth ----
      router.post('/login', (req, res) => {
        const b = body(req);
        const email = typeof b.email === 'string' ? b.email : '';
        const password = typeof b.password === 'string' ? b.password : '';
        const user = USERS.find((u) => u.email === email);
        if (!user || user.password !== password) {
          addAudit(email || '(none)', 'login.failed', 'Wrong email or password');
          return fail(res, 401, 'Invalid email or password', 'INVALID_CREDENTIALS');
        }
        const token = sessions.create(user, res);
        addAudit(user.email, 'login', `Role ${user.role}`);
        res.json({ token, email: user.email, name: user.name, role: user.role });
      });
      router.post('/logout', (req, res) => {
        const u = sessions.get(req);
        if (u) addAudit(u.email, 'logout', '');
        sessions.end(req, res);
        res.json({ ok: true });
      });
      router.get('/me', (req, res) => {
        const u = who(req, res);
        if (u) res.json({ email: u.email, name: u.name, role: u.role });
      });

      // ---- accounts ----
      router.get('/accounts', (req, res) => {
        const u = customer(req, res);
        if (!u) return;
        const list = ctx.mutants(req).has('bank-other-customer-account-visible') ? accounts : accounts.filter((a) => a.ownerEmail === u.email);
        res.json({ items: list.map(({ ownerEmail: _o, ...a }) => a) });
      });
      const ownAccount = (req: Request, res: Response, u: User, id: string, allowAuditor = false): Account | undefined => {
        const a = accounts.find((x) => x.id === id);
        if (!a) {
          fail(res, 404, 'Account not found', 'ACCOUNT_NOT_FOUND');
          return undefined;
        }
        if (a.ownerEmail !== u.email && !allowAuditor) {
          fail(res, 403, 'Forbidden', 'FORBIDDEN');
          return undefined;
        }
        return a;
      };
      router.get('/accounts/:id', (req, res) => {
        const u = customer(req, res);
        if (!u) return;
        const a = ownAccount(req, res, u, String(req.params.id));
        if (a) res.json({ id: a.id, name: a.name, type: a.type, balanceCents: a.balanceCents });
      });
      router.get('/accounts/:id/transactions', (req, res) => {
        const u = customer(req, res);
        if (!u) return;
        const a = ownAccount(req, res, u, String(req.params.id));
        if (!a) return;
        const q = req.query as Record<string, unknown>;
        const fields: Record<string, string> = {};
        const page = intQuery(q, 'page', 1, 1, 100000, fields);
        const pageSize = intQuery(q, 'pageSize', 5, 1, 50, fields);
        const str = (k: string) => (typeof q[k] === 'string' ? (q[k] as string).trim() : '');
        const type = str('type');
        const from = str('from');
        const to = str('to');
        const text = str('q').toLowerCase();
        if (q.type !== undefined && type !== '' && type !== 'debit' && type !== 'credit') fields.type = 'type must be debit or credit';
        for (const [k, v] of [['from', from], ['to', to]] as const) {
          if (v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) fields[k] = `${k} must be a date like 2026-02-28`;
        }
        if (Object.keys(fields).length) return fail(res, 400, 'Invalid query', 'INVALID_QUERY', { fields });
        let list = txs.filter((t) => t.accountId === a.id);
        if (type) list = list.filter((t) => t.type === type);
        if (from) list = list.filter((t) => t.at.slice(0, 10) >= from);
        if (to) list = list.filter((t) => t.at.slice(0, 10) <= to);
        if (text) list = list.filter((t) => t.description.toLowerCase().includes(text) || t.counterparty.toLowerCase().includes(text));
        const dir = ctx.mutants(req).has('bank-history-wrong-order') ? 1 : -1;
        list.sort((x, y) => (x.at.localeCompare(y.at) || x.id.localeCompare(y.id)) * dir);
        res.json({ items: list.slice((page - 1) * pageSize, page * pageSize), total: list.length, page, pageSize });
      });

      // ---- beneficiaries ----
      router.get('/beneficiaries', (req, res) => {
        const u = customer(req, res);
        if (!u) return;
        res.json({ items: bens.filter((b) => b.ownerEmail === u.email).map(({ ownerEmail: _o, ...b }) => b) });
      });
      router.post('/beneficiaries', (req, res) => {
        const u = customer(req, res);
        if (!u) return;
        const b = body(req);
        const name = typeof b.name === 'string' ? b.name.trim() : '';
        const num = typeof b.accountNumber === 'string' ? b.accountNumber.trim().toUpperCase() : '';
        const fields: Record<string, string> = {};
        if (name.length < 2 || name.length > 40) fields.name = 'Name must be 2 to 40 characters long';
        if (!/^ACC-\d{4}$/.test(num)) fields.accountNumber = 'Account number must look like ACC-1234';
        else if (accounts.some((a) => a.id === num && a.ownerEmail === u.email)) fields.accountNumber = 'This is your own account. Choose it directly when you transfer';
        if (Object.keys(fields).length) return fail(res, 422, 'Validation failed', 'VALIDATION_ERROR', { fields });
        if (bens.some((x) => x.ownerEmail === u.email && x.accountNumber === num)) {
          return fail(res, 409, 'This beneficiary already exists', 'DUPLICATE_BENEFICIARY', { fields: { accountNumber: 'Already in your list' } });
        }
        const ben: Beneficiary = { id: `BEN-${counters.ben++}`, ownerEmail: u.email, name, accountNumber: num };
        bens.push(ben);
        addAudit(u.email, 'beneficiary.add', `${name} ${num}`);
        res.status(201).json({ id: ben.id, name, accountNumber: num });
      });
      router.delete('/beneficiaries/:id', (req, res) => {
        const u = customer(req, res);
        if (!u) return;
        const ben = bens.find((x) => x.id === String(req.params.id));
        if (!ben) return fail(res, 404, 'Beneficiary not found', 'BENEFICIARY_NOT_FOUND');
        if (ben.ownerEmail !== u.email) return fail(res, 403, 'Forbidden', 'FORBIDDEN');
        bens = bens.filter((x) => x !== ben);
        addAudit(u.email, 'beneficiary.remove', `${ben.name} ${ben.accountNumber}`);
        res.status(204).end();
      });

      // ---- transfers ----
      const usedToday = (email: string) => {
        const today = clock().toISOString().slice(0, 10);
        return transfers.filter((t) => t.ownerEmail === email && t.status === 'completed' && t.completedAt?.slice(0, 10) === today).reduce((n, t) => n + t.amountCents, 0);
      };
      /** Balance and limit checks, shared by create and confirm. Returns true when it sent an error. */
      const stateErrors = (req: Request, res: Response, from: Account, email: string, amountCents: number): boolean => {
        if (amountCents > from.balanceCents) {
          fail(res, 409, 'Not enough money in the account', 'INSUFFICIENT_FUNDS', { balanceCents: from.balanceCents });
          return true;
        }
        const used = usedToday(email);
        if (!ctx.mutants(req).has('bank-transfer-ignores-limit') && used + amountCents > BANK_DAILY_LIMIT_CENTS) {
          fail(res, 409, 'This transfer is over the daily limit', 'DAILY_LIMIT_EXCEEDED', { limitCents: BANK_DAILY_LIMIT_CENTS, usedTodayCents: used });
          return true;
        }
        return false;
      };
      const execute = (req: Request, t: Transfer, from: Account, actor: string) => {
        if (!ctx.mutants(req).has('bank-balance-not-debited')) from.balanceCents -= t.amountCents;
        addTx(from, 'debit', t.amountCents, t.note || 'Transfer', t.toAccount, t.id);
        const dest = accounts.find((a) => a.id === t.toAccount);
        if (dest) {
          dest.balanceCents += t.amountCents;
          addTx(dest, 'credit', t.amountCents, t.note || 'Transfer', from.id, t.id);
        }
        t.status = 'completed';
        t.completedAt = clock().toISOString();
        if (!ctx.mutants(req).has('bank-audit-missing-entry')) addAudit(actor, 'transfer.confirm', `${t.id} ${money(t.amountCents)} ${from.id} to ${t.toAccount}`);
      };
      const view = (t: Transfer) => ({ id: t.id, fromAccountId: t.fromAccountId, toAccount: t.toAccount, amountCents: t.amountCents, note: t.note, status: t.status, createdAt: t.createdAt });

      router.post('/transfers', (req, res) => {
        const u = who(req, res);
        if (!u) return;
        const m = ctx.mutants(req);
        if (u.role !== 'customer' && !m.has('bank-auditor-can-transfer')) return fail(res, 403, 'Forbidden', 'FORBIDDEN');
        const b = body(req);
        const fields: Record<string, string> = {};
        const fromId = typeof b.fromAccountId === 'string' ? b.fromAccountId : '';
        const toAcc = typeof b.toAccount === 'string' ? b.toAccount : '';
        const amount = b.amountCents;
        const note = typeof b.note === 'string' ? b.note.trim() : '';
        if (!fromId) fields.fromAccountId = 'Choose the account to send from';
        if (!toAcc) fields.toAccount = 'Choose who gets the money';
        if (typeof amount !== 'number' || !Number.isInteger(amount)) fields.amountCents = 'Amount must be a whole number of cents';
        else if (amount === 0 || (amount < 0 && !m.has('bank-negative-amount-accepted'))) fields.amountCents = 'Amount must be more than zero';
        if (note.length > 60) fields.note = 'Note can be at most 60 characters';
        if (Object.keys(fields).length) return fail(res, 422, 'Validation failed', 'VALIDATION_ERROR', { fields });
        const amountCents = amount as number;
        const from = ownAccount(req, res, u, fromId, u.role !== 'customer');
        if (!from) return;
        if (toAcc === from.id && !m.has('bank-same-account-allowed')) {
          return fail(res, 422, 'You cannot send money to the same account', 'SAME_ACCOUNT', { fields: { toAccount: 'Choose a different account' } });
        }
        const known = accounts.some((a) => a.id === toAcc && a.ownerEmail === from.ownerEmail) || bens.some((x) => x.ownerEmail === from.ownerEmail && x.accountNumber === toAcc);
        if (!known) return fail(res, 422, 'The receiver is not one of your accounts or beneficiaries', 'BENEFICIARY_NOT_FOUND', { fields: { toAccount: 'Add this receiver as a beneficiary first' } });
        if (stateErrors(req, res, from, from.ownerEmail, amountCents)) return;
        const t: Transfer = { id: `TRF-${String(counters.transfer++).padStart(4, '0')}`, ownerEmail: from.ownerEmail, fromAccountId: from.id, toAccount: toAcc, amountCents, note, status: 'pending', createdAt: clock().toISOString() };
        transfers.push(t);
        addAudit(u.email, 'transfer.create', `${t.id} ${money(amountCents)} ${from.id} to ${toAcc}`);
        if (m.has('bank-confirm-skipped')) execute(req, t, from, u.email);
        res.status(201).json(view(t));
      });
      router.post('/transfers/:id/confirm', (req, res) => {
        const u = customer(req, res);
        if (!u) return;
        const t = transfers.find((x) => x.id === String(req.params.id));
        if (!t) return fail(res, 404, 'Transfer not found', 'TRANSFER_NOT_FOUND');
        if (t.ownerEmail !== u.email) return fail(res, 403, 'Forbidden', 'FORBIDDEN');
        if (t.status !== 'pending') return fail(res, 409, 'This transfer is already confirmed', 'ALREADY_CONFIRMED');
        const from = accounts.find((a) => a.id === t.fromAccountId)!;
        if (stateErrors(req, res, from, u.email, t.amountCents)) return;
        execute(req, t, from, u.email);
        res.json({ ...view(t), balanceCents: from.balanceCents });
      });
      router.get('/transfers/:id', (req, res) => {
        const u = customer(req, res);
        if (!u) return;
        const t = transfers.find((x) => x.id === String(req.params.id));
        if (!t) return fail(res, 404, 'Transfer not found', 'TRANSFER_NOT_FOUND');
        if (t.ownerEmail !== u.email) return fail(res, 403, 'Forbidden', 'FORBIDDEN');
        res.json(view(t));
      });

      // ---- audit (auditor only, read only) ----
      router.get('/audit', (req, res) => {
        const u = who(req, res);
        if (!u) return;
        if (u.role !== 'auditor') return fail(res, 403, 'Forbidden', 'FORBIDDEN');
        const q = req.query as Record<string, unknown>;
        const fields: Record<string, string> = {};
        const page = intQuery(q, 'page', 1, 1, 100000, fields);
        const pageSize = intQuery(q, 'pageSize', 10, 1, 50, fields);
        if (Object.keys(fields).length) return fail(res, 400, 'Invalid query', 'INVALID_QUERY', { fields });
        const action = typeof q.action === 'string' ? q.action.trim() : '';
        const list = audit.filter((e) => !action || e.action === action);
        res.json({ items: list.slice((page - 1) * pageSize, page * pageSize), total: list.length, page, pageSize });
      });
      router.all('/audit', (req, res) => {
        if (!who(req, res)) return;
        res.setHeader('Allow', 'GET');
        fail(res, 405, 'The audit log is read only', 'METHOD_NOT_ALLOWED');
      });

      router.use((_req, res) => fail(res, 404, 'Not found', 'NOT_FOUND'));
      app.use('/api/bank', router);
      app.use('/api/bank', (err: { status?: number; type?: string }, _req: Request, res: Response, _next: NextFunction) => {
        if (err?.type === 'entity.parse.failed') return fail(res, 400, 'The body is not valid JSON', 'INVALID_JSON');
        fail(res, err?.status && err.status >= 400 && err.status < 500 ? err.status : 500, 'Request failed', 'REQUEST_FAILED');
      });

      // ---- pages ----
      const NAV: Record<string, Array<[string, string]>> = {
        customer: [['/bank/accounts', 'Accounts'], ['/bank/beneficiaries', 'Beneficiaries'], ['/bank/transfer', 'Transfer'], ['/bank/history', 'History']],
        auditor: [['/bank/audit', 'Audit log']],
      };
      const serve = (path: string, title: string, bodyHtml: string, script: string, publicPage = false) => {
        app.get(path, (_req, res) => {
          res.type('html').send(pageHtml({ prefix: '/bank', appName: 'Practice Bank', title, body: bodyHtml, script, publicPage }));
        });
      };
      app.get('/bank/common.js', (_req, res) => {
        res.type('application/javascript').send(clientJs('/bank', '/api/bank', NAV));
      });
      app.get(['/bank', '/bank/'], (_req, res) => res.redirect('/bank/login'));

      serve('/bank/login', 'Bank login', `<h1>Bank login</h1>
<form id="f" novalidate>
<label for="email">Email</label><input id="email" name="email" type="email" autocomplete="username">
<label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password">
<button type="submit">Sign in</button>
<p id="login-error" role="alert" data-testid="login-error"></p>
</form>`, String.raw`
document.getElementById('f').addEventListener('submit',async function(e){
  e.preventDefault();
  var r=await api('POST','/login',{email:document.getElementById('email').value,password:document.getElementById('password').value});
  if(r.status===200){location.href=r.data.role==='auditor'?'/bank/audit':'/bank/accounts';}
  else{document.getElementById('login-error').textContent=r.data&&r.data.error?r.data.error:'Sign in failed';}
});
ready();`, true);

      serve('/bank/accounts', 'Accounts', `<h1>Your accounts</h1><div id="out"></div>`, String.raw`
(async function(){
  var u=await initPage();if(!u)return;
  var r=await api('GET','/accounts');
  if(r.status===403){denied('Access denied. This page is for customers.');ready();return;}
  var rows=r.data.items.map(function(a){return '<tr data-testid="account-row"><td>'+esc(a.name)+'</td><td data-testid="account-number">'+esc(a.id)+'</td><td>'+esc(a.type)+'</td><td data-testid="balance">'+money(a.balanceCents)+'</td><td><a href="/bank/history?account='+encodeURIComponent(a.id)+'" aria-label="History for '+esc(a.id)+'">History</a></td></tr>';}).join('');
  document.getElementById('out').innerHTML='<table aria-label="Accounts"><thead><tr><th>Name</th><th>Number</th><th>Type</th><th>Balance</th><th>Actions</th></tr></thead><tbody>'+rows+'</tbody></table>';
  ready();
})();`);

      serve('/bank/beneficiaries', 'Beneficiaries', `<h1>Beneficiaries</h1>
<form id="f" novalidate>
<label for="name">Name</label><input id="name" name="name">
<p class="field-error" id="err-name" role="alert"></p>
<label for="acc">Account number</label><input id="acc" name="accountNumber" placeholder="ACC-1234">
<p class="field-error" id="err-accountNumber" role="alert"></p>
<button type="submit">Add beneficiary</button>
</form>
<p id="msg" role="status" data-testid="beneficiary-status"></p>
<div id="out"></div>`, String.raw`
async function load(){
  var r=await api('GET','/beneficiaries');
  if(r.status===403){denied('Access denied. This page is for customers.');ready();return false;}
  var rows=r.data.items.map(function(b){return '<tr data-testid="beneficiary-row"><td>'+esc(b.name)+'</td><td>'+esc(b.accountNumber)+'</td><td><button type="button" data-id="'+esc(b.id)+'" aria-label="Remove '+esc(b.name)+'">Remove</button></td></tr>';}).join('');
  document.getElementById('out').innerHTML='<table aria-label="Beneficiaries"><thead><tr><th>Name</th><th>Account number</th><th>Actions</th></tr></thead><tbody>'+rows+'</tbody></table>';
  document.querySelectorAll('button[data-id]').forEach(function(b){b.onclick=async function(){
    var d=await api('DELETE','/beneficiaries/'+b.getAttribute('data-id'));
    document.getElementById('msg').textContent=d.status===204?'Beneficiary removed':(d.data&&d.data.error)||'Could not remove';
    load();};});
  return true;
}
(async function(){
  var u=await initPage();if(!u)return;
  if(!(await load()))return;
  document.getElementById('f').addEventListener('submit',async function(e){
    e.preventDefault();
    var r=await api('POST','/beneficiaries',{name:document.getElementById('name').value,accountNumber:document.getElementById('acc').value});
    fieldErrors(r.data&&r.data.fields);
    if(r.status===201){document.getElementById('msg').textContent='Beneficiary added';document.getElementById('f').reset();load();}
    else{document.getElementById('msg').textContent='';}
  });
  ready();
})();`);

      serve('/bank/transfer', 'Transfer money', `<h1>Transfer money</h1>
<form id="f" novalidate>
<label for="from">From account</label><select id="from" name="from"></select>
<label for="to">To</label><select id="to" name="to"></select>
<label for="amount">Amount (for example 25.00)</label><input id="amount" name="amount" inputmode="decimal">
<label for="note">Note (optional)</label><input id="note" name="note">
<button type="submit">Review transfer</button>
</form>
<p id="err" role="alert" data-testid="transfer-error"></p>
<section id="review" aria-labelledby="rh" hidden>
<h2 id="rh">Confirm your transfer</h2>
<p data-testid="transfer-summary" id="summary"></p>
<button type="button" id="confirm">Confirm transfer</button>
<button type="button" id="cancel">Cancel</button>
</section>
<p id="done" role="status" data-testid="transfer-result"></p>`, String.raw`
var pending=null;
function setErr(r){var d=r.data||{};var t=d.error||'Something went wrong';if(d.fields)t+=': '+Object.keys(d.fields).map(function(k){return d.fields[k];}).join(' ');document.getElementById('err').textContent=t;}
function parseAmount(s){var m=/^\s*(-?)(\d+)(?:\.(\d{1,2}))?\s*$/.exec(s);if(!m)return null;var c=Number(m[2])*100+Number(((m[3]||'')+'00').slice(0,2));return m[1]?-c:c;}
async function fill(){
  var a=await api('GET','/accounts');var b=await api('GET','/beneficiaries');
  if(a.status===403){denied('Access denied. This page is for customers.');ready();return false;}
  document.getElementById('from').innerHTML=a.data.items.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.name)+' '+esc(x.id)+' ('+money(x.balanceCents)+')</option>';}).join('');
  document.getElementById('to').innerHTML=a.data.items.map(function(x){return '<option value="'+esc(x.id)+'">My account: '+esc(x.name)+' '+esc(x.id)+'</option>';}).join('')+b.data.items.map(function(x){return '<option value="'+esc(x.accountNumber)+'">'+esc(x.name)+' ('+esc(x.accountNumber)+')</option>';}).join('');
  return true;
}
(async function(){
  var u=await initPage();if(!u)return;
  if(!(await fill()))return;
  document.getElementById('f').addEventListener('submit',async function(e){
    e.preventDefault();
    document.getElementById('err').textContent='';document.getElementById('done').textContent='';
    document.getElementById('review').hidden=true;
    var cents=parseAmount(document.getElementById('amount').value);
    if(cents===null){document.getElementById('err').textContent='Enter an amount like 25.00';return;}
    var r=await api('POST','/transfers',{fromAccountId:document.getElementById('from').value,toAccount:document.getElementById('to').value,amountCents:cents,note:document.getElementById('note').value});
    if(r.status!==201){setErr(r);return;}
    if(r.data.status==='completed'){document.getElementById('done').textContent='Transfer completed';await fill();return;}
    pending=r.data;
    document.getElementById('summary').textContent='Send '+money(pending.amountCents)+' from '+pending.fromAccountId+' to '+pending.toAccount;
    document.getElementById('review').hidden=false;
  });
  document.getElementById('cancel').onclick=function(){pending=null;document.getElementById('review').hidden=true;document.getElementById('done').textContent='Transfer cancelled';};
  document.getElementById('confirm').onclick=async function(){
    if(!pending)return;
    var r=await api('POST','/transfers/'+pending.id+'/confirm',{});
    document.getElementById('review').hidden=true;
    if(r.status===200){document.getElementById('done').textContent='Transfer completed';pending=null;await fill();}
    else setErr(r);
  };
  ready();
})();`);

      serve('/bank/history', 'Transaction history', `<h1>Transaction history</h1>
<form id="f" novalidate>
<label for="account">Account</label><select id="account"></select>
<label for="type">Type</label><select id="type"><option value="">All</option><option value="debit">Debit</option><option value="credit">Credit</option></select>
<label for="from">From date</label><input id="from" type="date">
<label for="to">To date</label><input id="to" type="date">
<label for="q">Search</label><input id="q" type="search">
<button type="submit">Apply filters</button>
</form>
<p id="err" role="alert"></p>
<p data-testid="tx-total" id="total"></p>
<div id="out"></div>
<nav aria-label="Pages"><button type="button" id="prev">Previous page</button> <span data-testid="page-info" id="info"></span> <button type="button" id="next">Next page</button></nav>`, String.raw`
var page=1,pages=1;
async function load(){
  var id=document.getElementById('account').value;
  var qs='?page='+page+'&pageSize=5';
  ['type','from','to','q'].forEach(function(k){var v=document.getElementById(k).value;if(v)qs+='&'+k+'='+encodeURIComponent(v);});
  var r=await api('GET','/accounts/'+encodeURIComponent(id)+'/transactions'+qs);
  if(r.status!==200){document.getElementById('err').textContent=(r.data&&r.data.error)||'Could not load';return;}
  document.getElementById('err').textContent='';
  var d=r.data;pages=Math.max(1,Math.ceil(d.total/d.pageSize));
  document.getElementById('total').textContent=d.total+' transactions';
  document.getElementById('info').textContent='Page '+d.page+' of '+pages;
  document.getElementById('prev').disabled=d.page<=1;document.getElementById('next').disabled=d.page>=pages;
  document.getElementById('out').innerHTML='<table aria-label="Transactions"><thead><tr><th>Date</th><th>Description</th><th>Type</th><th>Amount</th><th>Balance</th></tr></thead><tbody>'+d.items.map(function(t){return '<tr data-testid="tx-row"><td>'+esc(t.at.slice(0,10))+'</td><td>'+esc(t.description)+'</td><td>'+esc(t.type)+'</td><td>'+money(t.amountCents)+'</td><td>'+money(t.balanceAfterCents)+'</td></tr>';}).join('')+'</tbody></table>';
}
(async function(){
  var u=await initPage();if(!u)return;
  var a=await api('GET','/accounts');
  if(a.status===403){denied('Access denied. This page is for customers.');ready();return;}
  var want=new URLSearchParams(location.search).get('account');
  document.getElementById('account').innerHTML=a.data.items.map(function(x){return '<option value="'+esc(x.id)+'"'+(x.id===want?' selected':'')+'>'+esc(x.name)+' '+esc(x.id)+'</option>';}).join('');
  document.getElementById('f').addEventListener('submit',function(e){e.preventDefault();page=1;load();});
  document.getElementById('prev').onclick=function(){if(page>1){page--;load();}};
  document.getElementById('next').onclick=function(){if(page<pages){page++;load();}};
  await load();ready();
})();`);

      serve('/bank/audit', 'Audit log', `<h1>Audit log</h1>
<form id="f" novalidate>
<label for="action">Action</label>
<select id="action"><option value="">All</option><option>login</option><option>login.failed</option><option>logout</option><option>beneficiary.add</option><option>beneficiary.remove</option><option>transfer.create</option><option>transfer.confirm</option></select>
<button type="submit">Apply filter</button>
</form>
<p data-testid="audit-total" id="total"></p>
<div id="out"></div>
<nav aria-label="Pages"><button type="button" id="prev">Previous page</button> <span data-testid="page-info" id="info"></span> <button type="button" id="next">Next page</button></nav>`, String.raw`
var page=1,pages=1;
async function load(){
  var a=document.getElementById('action').value;
  var r=await api('GET','/audit?page='+page+'&pageSize=10'+(a?'&action='+encodeURIComponent(a):''));
  if(r.status===403){denied('Access denied. This page is for auditors.');return;}
  var d=r.data;pages=Math.max(1,Math.ceil(d.total/d.pageSize));
  document.getElementById('total').textContent=d.total+' entries';
  document.getElementById('info').textContent='Page '+d.page+' of '+pages;
  document.getElementById('prev').disabled=d.page<=1;document.getElementById('next').disabled=d.page>=pages;
  document.getElementById('out').innerHTML='<table aria-label="Audit entries"><thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Detail</th></tr></thead><tbody>'+d.items.map(function(e){return '<tr data-testid="audit-row"><td>'+esc(e.at)+'</td><td>'+esc(e.actor)+'</td><td>'+esc(e.action)+'</td><td>'+esc(e.detail)+'</td></tr>';}).join('')+'</tbody></table>';
}
(async function(){
  var u=await initPage();if(!u)return;
  document.getElementById('f').addEventListener('submit',function(e){e.preventDefault();page=1;load();});
  document.getElementById('prev').onclick=function(){if(page>1){page--;load();}};
  document.getElementById('next').onclick=function(){if(page<pages){page++;load();}};
  await load();ready();
})();`);
    },
  };
}

export const bankLab: LabModule = createBankLab();
