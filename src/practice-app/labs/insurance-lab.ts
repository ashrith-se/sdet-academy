import type { Express, NextFunction, Request, Response } from 'express';
import express from 'express';
import type { LabContext, LabModule } from './index.js';
import { type Clock, Sessions, clientJs, counterClock, fail, intQuery, isObj, pageHtml } from './project-common.js';

/**
 * Project 8: synthetic insurance. Pages under /insurance/*, REST under /api/insurance/*.
 * Fake money (whole cents). Uploads are dummy: only the file name and size are stored.
 * Contract: docs/LAB_CONTRACT_INSURANCE.md
 */

type Role = 'customer' | 'adjuster';
interface User {
  email: string;
  password: string;
  name: string;
  role: Role;
}
type Product = 'home' | 'auto' | 'travel';
interface Policy {
  id: string;
  holderEmail: string;
  holderName: string;
  product: Product;
  status: 'active' | 'cancelled';
  premiumCents: number;
  coverCents: number;
  startDate: string;
  endDate: string;
}
interface Doc {
  id: string;
  ownerEmail: string;
  fileName: string;
  sizeBytes: number;
  uploadedAt: string;
}
type ClaimStatus = 'submitted' | 'in-review' | 'approved' | 'rejected';
type ClaimType = 'damage' | 'theft' | 'medical';
interface Claim {
  id: string;
  policyId: string;
  ownerEmail: string;
  type: ClaimType;
  amountCents: number;
  description: string;
  documentId: string | null;
  status: ClaimStatus;
  createdAt: string;
  updatedAt: string;
}
interface AuditEntry {
  id: number;
  at: string;
  actor: string | null;
  action: string;
  claimId: string | null;
  from: string | null;
  to: string | null;
  note: string;
}

export const INSURANCE_TODAY = '2026-03-02';
export const MAX_UPLOAD_BYTES = 102_400;
const START = `${INSURANCE_TODAY}T09:00:00.000Z`;
const PRODUCTS: Record<Product, { premiumCents: number; coverCents: number }> = {
  home: { premiumCents: 12_000, coverCents: 5_000_000 },
  auto: { premiumCents: 8_000, coverCents: 2_000_000 },
  travel: { premiumCents: 1_500, coverCents: 500_000 },
};
const CLAIM_TYPES: ClaimType[] = ['damage', 'theft', 'medical'];
const STATUSES: ClaimStatus[] = ['submitted', 'in-review', 'approved', 'rejected'];
const NEXT: Record<ClaimStatus, ClaimStatus[]> = {
  submitted: ['in-review'],
  'in-review': ['approved', 'rejected'],
  approved: [],
  rejected: [],
};
const USERS: User[] = [
  { email: 'pat@example.test', password: 'Policy123!', name: 'Pat Policyholder', role: 'customer' },
  { email: 'lee@example.test', password: 'Policy123!', name: 'Lee Second', role: 'customer' },
  { email: 'adjuster@example.test', password: 'Adjust123!', name: 'Adi Adjuster', role: 'adjuster' },
];

function validDate(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;
}
export function ageOn(dob: string, today: string): number {
  const [y, m, d] = dob.split('-').map(Number) as [number, number, number];
  const [ty, tm, td] = today.split('-').map(Number) as [number, number, number];
  return ty - y - (tm < m || (tm === m && td < d) ? 1 : 0);
}
const plusYear = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCFullYear(d.getUTCFullYear() + 1);
  return d.toISOString().slice(0, 10);
};

export function createInsuranceLab(opts: { clock?: Clock } = {}): LabModule {
  const counter = counterClock(START);
  const clock: Clock = opts.clock ?? counter.now;
  return {
    mutants: {
      'ins-age-rule-off-by-one': 'The age rule rejects people who are exactly 18 or exactly 70 years old.',
      'ins-upload-accepts-exe': 'The dummy upload also accepts .exe files.',
      'ins-claim-over-cover-accepted': 'A claim for more than the policy cover is accepted.',
      'ins-status-skips-review': 'A claim can go from submitted straight to approved or rejected.',
      'ins-audit-missing-actor': 'Audit entries for status changes have no actor.',
      'ins-customer-can-approve': 'A customer can change the status of a claim instead of getting 403.',
      'ins-policy-premium-wrong': 'The age loading is applied to people under 50 instead of people 50 and over.',
      'ins-claim-visible-to-other-customer': 'A customer can list and read the claims of other customers.',
      'ins-upload-accepts-large-file': 'The dummy upload accepts files over 100 KB.',
    },

    register(app: Express, ctx: LabContext) {
      const sessions = new Sessions<User>('ins_session');
      let policies: Policy[] = [];
      let docs: Doc[] = [];
      let claims: Claim[] = [];
      let audit: AuditEntry[] = [];
      let n = { policy: 3001, doc: 1, claim: 3001, audit: 1 };

      const log = (actor: string | null, action: string, claimId: string | null, from: string | null, to: string | null, note = '', at = clock().toISOString()) => {
        audit.push({ id: n.audit++, at, actor, action, claimId, from, to, note });
      };

      function seed() {
        n = { policy: 3001, doc: 1002, claim: 3001, audit: 1 };
        policies = [
          { id: 'POL-1001', holderEmail: 'pat@example.test', holderName: 'Pat Policyholder', product: 'home', status: 'active', premiumCents: 12_000, coverCents: 5_000_000, startDate: '2026-01-01', endDate: '2027-01-01' },
          { id: 'POL-2001', holderEmail: 'lee@example.test', holderName: 'Lee Second', product: 'auto', status: 'active', premiumCents: 8_000, coverCents: 2_000_000, startDate: '2026-01-15', endDate: '2027-01-15' },
        ];
        docs = [{ id: 'DOC-1001', ownerEmail: 'pat@example.test', fileName: 'window-photo.png', sizeBytes: 20_480, uploadedAt: '2026-02-28T10:00:00.000Z' }];
        claims = [
          { id: 'CLM-1001', policyId: 'POL-1001', ownerEmail: 'pat@example.test', type: 'damage', amountCents: 25_000, description: 'Cracked window after a storm', documentId: 'DOC-1001', status: 'submitted', createdAt: '2026-03-01T08:00:00.000Z', updatedAt: '2026-03-01T08:00:00.000Z' },
          { id: 'CLM-2001', policyId: 'POL-2001', ownerEmail: 'lee@example.test', type: 'theft', amountCents: 90_000, description: 'Car radio was stolen', documentId: null, status: 'in-review', createdAt: '2026-03-01T09:00:00.000Z', updatedAt: '2026-03-01T11:00:00.000Z' },
        ];
        audit = [];
        log('pat@example.test', 'policy.created', null, null, 'POL-1001', '', '2026-01-01T09:00:00.000Z');
        log('lee@example.test', 'policy.created', null, null, 'POL-2001', '', '2026-01-15T09:00:00.000Z');
        log('pat@example.test', 'claim.submitted', 'CLM-1001', null, 'submitted', '', '2026-03-01T08:00:00.000Z');
        log('lee@example.test', 'claim.submitted', 'CLM-2001', null, 'submitted', '', '2026-03-01T09:00:00.000Z');
        log('adjuster@example.test', 'claim.status_changed', 'CLM-2001', 'submitted', 'in-review', 'Looking at it', '2026-03-01T11:00:00.000Z');
      }
      seed();
      ctx.onReset(() => {
        sessions.clear();
        counter.reset();
        seed();
      });

      const router = express.Router();
      const who = (res: Response, req: Request): User | undefined => {
        const u = sessions.get(req);
        if (!u) {
          res.setHeader('WWW-Authenticate', 'Bearer');
          fail(res, 401, 'Unauthorized', 'UNAUTHORIZED');
        }
        return u;
      };
      const forbid = (res: Response) => fail(res, 403, 'Forbidden', 'FORBIDDEN');
      const customer = (req: Request, res: Response): User | undefined => {
        const u = who(res, req);
        if (!u) return undefined;
        if (u.role !== 'customer') {
          forbid(res);
          return undefined;
        }
        return u;
      };
      const body = (req: Request): Record<string, unknown> => (isObj(req.body) ? req.body : {});
      const invalid = (res: Response, fields: Record<string, string>, code = 'VALIDATION_ERROR') => fail(res, 422, 'Validation failed', code, { fields });
      const policyView = (p: Policy) => ({ id: p.id, holderName: p.holderName, holderEmail: p.holderEmail, product: p.product, status: p.status, premiumCents: p.premiumCents, coverCents: p.coverCents, startDate: p.startDate, endDate: p.endDate });
      const claimView = (c: Claim) => ({ id: c.id, policyId: c.policyId, type: c.type, amountCents: c.amountCents, description: c.description, documentId: c.documentId, status: c.status, ownerEmail: c.ownerEmail, createdAt: c.createdAt, updatedAt: c.updatedAt });
      const docView = (d: Doc) => ({ id: d.id, fileName: d.fileName, sizeBytes: d.sizeBytes, uploadedAt: d.uploadedAt });
      const sees = (req: Request, u: User, ownerEmail: string) => u.role === 'adjuster' || ownerEmail === u.email || ctx.mutants(req).has('ins-claim-visible-to-other-customer');

      // ---- auth ----
      router.post('/login', (req, res) => {
        const b = body(req);
        const user = USERS.find((x) => x.email === b.email);
        if (!user || user.password !== b.password) return fail(res, 401, 'Invalid email or password', 'INVALID_CREDENTIALS');
        const token = sessions.create(user, res);
        res.json({ token, email: user.email, name: user.name, role: user.role });
      });
      router.post('/logout', (req, res) => {
        sessions.end(req, res);
        res.json({ ok: true });
      });
      router.get('/me', (req, res) => {
        const u = who(res, req);
        if (u) res.json({ email: u.email, name: u.name, role: u.role });
      });

      // ---- policies (onboarding creates one) ----
      router.post('/policies', (req, res) => {
        const u = customer(req, res);
        if (!u) return;
        const m = ctx.mutants(req);
        const b = body(req);
        const fields: Record<string, string> = {};
        const fullName = typeof b.fullName === 'string' ? b.fullName.trim() : '';
        const email = typeof b.email === 'string' ? b.email.trim() : '';
        const dob = typeof b.dateOfBirth === 'string' ? b.dateOfBirth.trim() : '';
        const product = b.product;
        if (fullName.length < 2 || fullName.length > 60) fields.fullName = 'Enter your full name (2 to 60 characters)';
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) fields.email = 'Enter a valid email address';
        let age = -1;
        if (!validDate(dob) || dob > INSURANCE_TODAY) fields.dateOfBirth = 'Enter a date of birth like 1990-04-15';
        else {
          age = ageOn(dob, INSURANCE_TODAY);
          const ok = m.has('ins-age-rule-off-by-one') ? age > 18 && age < 70 : age >= 18 && age <= 70;
          if (!ok) fields.dateOfBirth = 'You must be 18 to 70 years old';
        }
        if (typeof product !== 'string' || !Object.hasOwn(PRODUCTS, product)) fields.product = 'Choose home, auto or travel';
        if (Object.keys(fields).length) return invalid(res, fields);
        const base = PRODUCTS[product as Product];
        const loaded = m.has('ins-policy-premium-wrong') ? age < 50 : age >= 50;
        const start = clock().toISOString().slice(0, 10);
        const p: Policy = {
          id: `POL-${n.policy++}`,
          holderEmail: u.email,
          holderName: fullName,
          product: product as Product,
          status: 'active',
          premiumCents: loaded ? Math.round(base.premiumCents * 1.25) : base.premiumCents,
          coverCents: base.coverCents,
          startDate: start,
          endDate: plusYear(start),
        };
        policies.push(p);
        log(u.email, 'policy.created', null, null, p.id);
        res.status(201).json(policyView(p));
      });
      router.get('/policies', (req, res) => {
        const u = who(res, req);
        if (!u) return;
        res.json({ items: policies.filter((p) => u.role === 'adjuster' || p.holderEmail === u.email).map(policyView) });
      });
      router.get('/policies/:id', (req, res) => {
        const u = who(res, req);
        if (!u) return;
        const p = policies.find((x) => x.id === String(req.params.id));
        if (!p) return fail(res, 404, 'Policy not found', 'POLICY_NOT_FOUND');
        if (u.role !== 'adjuster' && p.holderEmail !== u.email) return forbid(res);
        res.json(policyView(p));
      });

      // ---- dummy documents: only the name and size are kept ----
      router.post('/documents', (req, res) => {
        const u = customer(req, res);
        if (!u) return;
        const m = ctx.mutants(req);
        const b = body(req);
        const fields: Record<string, string> = {};
        const fileName = typeof b.fileName === 'string' ? b.fileName.trim() : '';
        const size = b.sizeBytes;
        let code = 'VALIDATION_ERROR';
        if (fileName.length < 1 || fileName.length > 100 || /[\\/]/.test(fileName)) fields.fileName = 'Enter a file name without folders (1 to 100 characters)';
        else {
          const ext = /\.([^.]+)$/.exec(fileName)?.[1]?.toLowerCase() ?? '';
          const allowed = ['pdf', 'png', ...(m.has('ins-upload-accepts-exe') ? ['exe'] : [])];
          if (!allowed.includes(ext)) {
            fields.fileName = 'Only .pdf and .png files are accepted';
            code = 'UNSUPPORTED_FILE_TYPE';
          }
        }
        if (typeof size !== 'number' || !Number.isInteger(size) || size < 1) fields.sizeBytes = 'File size must be a whole number of bytes, at least 1';
        else if (size > MAX_UPLOAD_BYTES && !m.has('ins-upload-accepts-large-file')) {
          fields.sizeBytes = 'The file must be 100 KB (102400 bytes) or smaller';
          code = fields.fileName ? 'VALIDATION_ERROR' : 'FILE_TOO_LARGE';
        }
        if (Object.keys(fields).length) return invalid(res, fields, Object.keys(fields).length > 1 ? 'VALIDATION_ERROR' : code);
        const d: Doc = { id: `DOC-${n.doc++}`, ownerEmail: u.email, fileName, sizeBytes: size as number, uploadedAt: clock().toISOString() };
        docs.push(d);
        log(u.email, 'document.uploaded', null, null, d.id, fileName);
        res.status(201).json(docView(d));
      });
      router.get('/documents', (req, res) => {
        const u = customer(req, res);
        if (!u) return;
        res.json({ items: docs.filter((d) => d.ownerEmail === u.email).map(docView) });
      });

      // ---- claims ----
      router.post('/claims', (req, res) => {
        const u = customer(req, res);
        if (!u) return;
        const m = ctx.mutants(req);
        const b = body(req);
        const fields: Record<string, string> = {};
        const policyId = typeof b.policyId === 'string' ? b.policyId : '';
        const description = typeof b.description === 'string' ? b.description.trim() : '';
        const amount = b.amountCents;
        const documentId = b.documentId === undefined || b.documentId === null || b.documentId === '' ? null : b.documentId;
        if (!policyId) fields.policyId = 'Choose a policy';
        if (typeof b.type !== 'string' || !(CLAIM_TYPES as string[]).includes(b.type)) fields.type = 'Choose damage, theft or medical';
        if (typeof amount !== 'number' || !Number.isInteger(amount) || amount < 1) fields.amountCents = 'Amount must be a whole number of cents, more than zero';
        if (description.length < 10 || description.length > 500) fields.description = 'Describe what happened (10 to 500 characters)';
        if (documentId !== null && typeof documentId !== 'string') fields.documentId = 'Document id must be text';
        if (Object.keys(fields).length) return invalid(res, fields);
        const p = policies.find((x) => x.id === policyId);
        if (!p) return fail(res, 404, 'Policy not found', 'POLICY_NOT_FOUND');
        if (p.holderEmail !== u.email) return forbid(res);
        if (p.status !== 'active') return fail(res, 409, 'This policy is not active', 'POLICY_NOT_ACTIVE');
        if ((amount as number) > p.coverCents && !m.has('ins-claim-over-cover-accepted')) {
          return invalid(res, { amountCents: 'The amount is more than the cover of this policy' }, 'CLAIM_OVER_COVER');
        }
        if (documentId !== null && !docs.some((d) => d.id === documentId && d.ownerEmail === u.email)) {
          return invalid(res, { documentId: 'Document not found. Upload it first' });
        }
        const now = clock().toISOString();
        const c: Claim = { id: `CLM-${n.claim++}`, policyId, ownerEmail: u.email, type: b.type as ClaimType, amountCents: amount as number, description, documentId: documentId as string | null, status: 'submitted', createdAt: now, updatedAt: now };
        claims.push(c);
        log(u.email, 'claim.submitted', c.id, null, 'submitted');
        res.status(201).json(claimView(c));
      });
      router.get('/claims', (req, res) => {
        const u = who(res, req);
        if (!u) return;
        const status = typeof req.query.status === 'string' ? req.query.status : '';
        if (status && !(STATUSES as string[]).includes(status)) return fail(res, 400, 'Invalid query', 'INVALID_QUERY', { fields: { status: 'status must be submitted, in-review, approved or rejected' } });
        const list = claims.filter((c) => sees(req, u, c.ownerEmail) && (!status || c.status === status));
        res.json({ items: list.map(claimView), total: list.length });
      });
      const claimFor = (req: Request, res: Response): { u: User; c: Claim } | undefined => {
        const u = who(res, req);
        if (!u) return undefined;
        const c = claims.find((x) => x.id === String(req.params.id));
        if (!c) {
          fail(res, 404, 'Claim not found', 'CLAIM_NOT_FOUND');
          return undefined;
        }
        if (!sees(req, u, c.ownerEmail)) {
          forbid(res);
          return undefined;
        }
        return { u, c };
      };
      router.get('/claims/:id', (req, res) => {
        const f = claimFor(req, res);
        if (f) res.json(claimView(f.c));
      });
      router.get('/claims/:id/history', (req, res) => {
        const f = claimFor(req, res);
        if (f) res.json({ items: audit.filter((e) => e.claimId === f.c.id) });
      });
      router.patch('/claims/:id/status', (req, res) => {
        const u = who(res, req);
        if (!u) return;
        const m = ctx.mutants(req);
        if (u.role !== 'adjuster' && !m.has('ins-customer-can-approve')) return forbid(res);
        const c = claims.find((x) => x.id === String(req.params.id));
        if (!c) return fail(res, 404, 'Claim not found', 'CLAIM_NOT_FOUND');
        const b = body(req);
        const to = b.status;
        const note = typeof b.note === 'string' ? b.note.trim() : '';
        if (typeof to !== 'string' || !(STATUSES as string[]).includes(to)) return invalid(res, { status: 'Status must be in-review, approved or rejected' });
        if (note.length > 200) return invalid(res, { note: 'Note can be at most 200 characters' });
        const next = m.has('ins-status-skips-review') && c.status === 'submitted' ? ['in-review', 'approved', 'rejected'] : NEXT[c.status];
        if (!(next as string[]).includes(to)) {
          return fail(res, 409, `A claim cannot go from ${c.status} to ${to}`, 'INVALID_TRANSITION', { allowed: NEXT[c.status] });
        }
        const from = c.status;
        c.status = to as ClaimStatus;
        c.updatedAt = clock().toISOString();
        log(m.has('ins-audit-missing-actor') ? null : u.email, 'claim.status_changed', c.id, from, to, note, c.updatedAt);
        res.json(claimView(c));
      });

      // ---- audit (adjuster only) ----
      router.get('/audit', (req, res) => {
        const u = who(res, req);
        if (!u) return;
        if (u.role !== 'adjuster') return forbid(res);
        const q = req.query as Record<string, unknown>;
        const fields: Record<string, string> = {};
        const page = intQuery(q, 'page', 1, 1, 100000, fields);
        const pageSize = intQuery(q, 'pageSize', 10, 1, 50, fields);
        if (Object.keys(fields).length) return fail(res, 400, 'Invalid query', 'INVALID_QUERY', { fields });
        res.json({ items: audit.slice((page - 1) * pageSize, page * pageSize), total: audit.length, page, pageSize });
      });

      router.use((_req, res) => fail(res, 404, 'Not found', 'NOT_FOUND'));
      app.use('/api/insurance', router);
      app.use('/api/insurance', (err: { status?: number; type?: string }, _req: Request, res: Response, _next: NextFunction) => {
        if (err?.type === 'entity.parse.failed') return fail(res, 400, 'The body is not valid JSON', 'INVALID_JSON');
        fail(res, err?.status && err.status >= 400 && err.status < 500 ? err.status : 500, 'Request failed', 'REQUEST_FAILED');
      });

      // ---- pages ----
      const NAV: Record<string, Array<[string, string]>> = {
        customer: [['/insurance/apply', 'Apply'], ['/insurance/policy', 'My policy'], ['/insurance/documents', 'Documents'], ['/insurance/claims/new', 'New claim'], ['/insurance/claims', 'Claims']],
        adjuster: [['/insurance/claims', 'Claims'], ['/insurance/audit', 'Audit history']],
      };
      const serve = (path: string, title: string, bodyHtml: string, script: string, publicPage = false) => {
        app.get(path, (_req, res) => {
          res.type('html').send(pageHtml({ prefix: '/insurance', appName: 'Practice Insurance', title, body: bodyHtml, script, publicPage }));
        });
      };
      app.get('/insurance/common.js', (_req, res) => {
        res.type('application/javascript').send(clientJs('/insurance', '/api/insurance', NAV));
      });
      app.get(['/insurance', '/insurance/'], (_req, res) => res.redirect('/insurance/login'));

      const CUSTOMER_ONLY = "Access denied. This page is for customers.";
      serve('/insurance/login', 'Insurance login', `<h1>Insurance login</h1>
<form id="f" novalidate>
<label for="email">Email</label><input id="email" name="email" type="email" autocomplete="username">
<label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password">
<button type="submit">Sign in</button>
<p id="login-error" role="alert" data-testid="login-error"></p>
</form>`, String.raw`
document.getElementById('f').addEventListener('submit',async function(e){
  e.preventDefault();
  var r=await api('POST','/login',{email:document.getElementById('email').value,password:document.getElementById('password').value});
  if(r.status===200){location.href=r.data.role==='adjuster'?'/insurance/claims':'/insurance/policy';}
  else{document.getElementById('login-error').textContent=r.data&&r.data.error?r.data.error:'Sign in failed';}
});
ready();`, true);

      serve('/insurance/apply', 'Apply for a policy', `<h1>Apply for a policy</h1>
<form id="f" novalidate>
<label for="fullName">Full name</label><input id="fullName" name="fullName" autocomplete="name">
<p class="field-error" id="err-fullName" role="alert"></p>
<label for="dob">Date of birth</label><input id="dob" name="dateOfBirth" type="date">
<p class="field-error" id="err-dateOfBirth" role="alert"></p>
<label for="email">Email</label><input id="email" name="email" type="email">
<p class="field-error" id="err-email" role="alert"></p>
<label for="product">Product</label>
<select id="product" name="product"><option value="">Choose a product</option><option value="home">Home</option><option value="auto">Auto</option><option value="travel">Travel</option></select>
<p class="field-error" id="err-product" role="alert"></p>
<button type="submit">Start policy</button>
</form>
<p id="msg" role="status" data-testid="apply-status"></p>`, String.raw`
(async function(){
  var u=await initPage();if(!u)return;
  document.getElementById('f').addEventListener('submit',async function(e){
    e.preventDefault();
    var r=await api('POST','/policies',{fullName:document.getElementById('fullName').value,dateOfBirth:document.getElementById('dob').value,email:document.getElementById('email').value,product:document.getElementById('product').value});
    fieldErrors(r.data&&r.data.fields);
    var msg=document.getElementById('msg');
    if(r.status===201){msg.innerHTML='Policy <span data-testid="new-policy-number">'+esc(r.data.id)+'</span> created. <a href="/insurance/policy?id='+esc(r.data.id)+'">View policy</a>';}
    else if(r.status===403){msg.textContent='';denied(${JSON.stringify(CUSTOMER_ONLY)});}
    else msg.textContent='';
  });
  ready();
})();`);

      serve('/insurance/policy', 'Policy details', `<h1>Policy details</h1>
<label for="pick">Policy</label><select id="pick"></select>
<dl id="out"></dl>`, String.raw`
async function show(id){
  var r=await api('GET','/policies/'+encodeURIComponent(id));
  var o=document.getElementById('out');
  if(r.status!==200){o.innerHTML='<p role="alert">'+esc((r.data&&r.data.error)||'Could not load')+'</p>';return;}
  var p=r.data;
  o.innerHTML='<dt>Policy number</dt><dd data-testid="policy-number">'+esc(p.id)+'</dd>'
   +'<dt>Holder</dt><dd data-testid="policy-holder">'+esc(p.holderName)+'</dd>'
   +'<dt>Product</dt><dd data-testid="policy-product">'+esc(p.product)+'</dd>'
   +'<dt>Status</dt><dd data-testid="policy-status">'+esc(p.status)+'</dd>'
   +'<dt>Monthly premium</dt><dd data-testid="policy-premium">'+money(p.premiumCents)+'</dd>'
   +'<dt>Cover</dt><dd data-testid="policy-cover">'+money(p.coverCents)+'</dd>'
   +'<dt>Start date</dt><dd data-testid="policy-start">'+esc(p.startDate)+'</dd>'
   +'<dt>End date</dt><dd data-testid="policy-end">'+esc(p.endDate)+'</dd>';
}
(async function(){
  var u=await initPage();if(!u)return;
  var l=await api('GET','/policies');
  var want=new URLSearchParams(location.search).get('id');
  var pick=document.getElementById('pick');
  pick.innerHTML=l.data.items.map(function(p){return '<option value="'+esc(p.id)+'"'+(p.id===want?' selected':'')+'>'+esc(p.id)+' ('+esc(p.product)+')</option>';}).join('');
  pick.onchange=function(){show(pick.value);};
  if(pick.value)await show(pick.value);
  else document.getElementById('out').innerHTML='<p>You have no policy yet. <a href="/insurance/apply">Apply for one</a>.</p>';
  ready();
})();`);

      serve('/insurance/documents', 'Documents', `<h1>Documents</h1>
<p>Dummy upload: only the file name and size are saved. Allowed: .pdf and .png, up to 100 KB.</p>
<form id="f" novalidate>
<label for="file">Choose a file</label><input id="file" name="file" type="file" accept=".pdf,.png">
<button type="submit">Upload document</button>
</form>
<p id="err" role="alert" data-testid="upload-error"></p>
<p id="msg" role="status" data-testid="upload-status"></p>
<div id="out"></div>`, String.raw`
async function load(){
  var r=await api('GET','/documents');
  if(r.status===403){denied(${JSON.stringify(CUSTOMER_ONLY)});return false;}
  document.getElementById('out').innerHTML='<table aria-label="Documents"><thead><tr><th>Id</th><th>File name</th><th>Size (bytes)</th></tr></thead><tbody>'+r.data.items.map(function(d){return '<tr data-testid="doc-row"><td>'+esc(d.id)+'</td><td>'+esc(d.fileName)+'</td><td>'+d.sizeBytes+'</td></tr>';}).join('')+'</tbody></table>';
  return true;
}
(async function(){
  var u=await initPage();if(!u)return;
  if(!(await load())){ready();return;}
  document.getElementById('f').addEventListener('submit',async function(e){
    e.preventDefault();
    document.getElementById('err').textContent='';document.getElementById('msg').textContent='';
    var f=document.getElementById('file').files[0];
    if(!f){document.getElementById('err').textContent='Choose a file first';return;}
    var r=await api('POST','/documents',{fileName:f.name,sizeBytes:f.size});
    if(r.status===201){document.getElementById('msg').textContent='Uploaded '+r.data.fileName+' ('+r.data.sizeBytes+' bytes)';await load();}
    else{var d=r.data||{};document.getElementById('err').textContent=d.fields?Object.keys(d.fields).map(function(k){return d.fields[k];}).join(' '):(d.error||'Upload failed');}
  });
  ready();
})();`);

      serve('/insurance/claims/new', 'Submit a claim', `<h1>Submit a claim</h1>
<form id="f" novalidate>
<label for="policy">Policy</label><select id="policy" name="policyId"></select>
<p class="field-error" id="err-policyId" role="alert"></p>
<label for="type">Claim type</label>
<select id="type" name="type"><option value="damage">Damage</option><option value="theft">Theft</option><option value="medical">Medical</option></select>
<p class="field-error" id="err-type" role="alert"></p>
<label for="amount">Amount (for example 250.00)</label><input id="amount" name="amount" inputmode="decimal">
<p class="field-error" id="err-amountCents" role="alert"></p>
<label for="description">Description</label><textarea id="description" name="description" rows="3"></textarea>
<p class="field-error" id="err-description" role="alert"></p>
<label for="doc">Linked document</label><select id="doc" name="documentId"></select>
<p class="field-error" id="err-documentId" role="alert"></p>
<button type="submit">Submit claim</button>
</form>
<p id="msg" role="status" data-testid="claim-result"></p>`, String.raw`
function parseAmount(s){var m=/^\s*(\d+)(?:\.(\d{1,2}))?\s*$/.exec(s);if(!m)return null;return Number(m[1])*100+Number(((m[2]||'')+'00').slice(0,2));}
(async function(){
  var u=await initPage();if(!u)return;
  var p=await api('GET','/policies');var d=await api('GET','/documents');
  if(d.status===403){denied(${JSON.stringify(CUSTOMER_ONLY)});ready();return;}
  document.getElementById('policy').innerHTML=p.data.items.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.id)+' ('+esc(x.product)+')</option>';}).join('');
  document.getElementById('doc').innerHTML='<option value="">No document</option>'+d.data.items.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.fileName)+' ('+esc(x.id)+')</option>';}).join('');
  document.getElementById('f').addEventListener('submit',async function(e){
    e.preventDefault();
    var msg=document.getElementById('msg');msg.textContent='';
    var cents=parseAmount(document.getElementById('amount').value);
    if(cents===null){fieldErrors({amountCents:'Enter an amount like 250.00'});return;}
    var r=await api('POST','/claims',{policyId:document.getElementById('policy').value,type:document.getElementById('type').value,amountCents:cents,description:document.getElementById('description').value,documentId:document.getElementById('doc').value||null});
    fieldErrors(r.data&&r.data.fields);
    if(r.status===201){msg.innerHTML='Claim <span data-testid="new-claim-id">'+esc(r.data.id)+'</span> submitted. <a href="/insurance/claims/'+esc(r.data.id)+'">Track this claim</a>';}
    else if(r.status===409){msg.textContent='';fieldErrors({policyId:r.data.error});}
  });
  ready();
})();`);

      serve('/insurance/claims', 'Claims', `<h1>Claims</h1>
<p id="links"></p>
<div id="out"></div>`, String.raw`
(async function(){
  var u=await initPage();if(!u)return;
  var r=await api('GET','/claims');
  if(u.role==='customer')document.getElementById('links').innerHTML='<a href="/insurance/claims/new">Submit a new claim</a>';
  document.getElementById('out').innerHTML='<table aria-label="Claims"><thead><tr><th>Claim</th><th>Policy</th><th>Type</th><th>Amount</th><th>Status</th></tr></thead><tbody>'+r.data.items.map(function(c){return '<tr data-testid="claim-row"><td><a href="/insurance/claims/'+esc(c.id)+'">'+esc(c.id)+'</a></td><td>'+esc(c.policyId)+'</td><td>'+esc(c.type)+'</td><td>'+money(c.amountCents)+'</td><td data-testid="claim-status">'+esc(c.status)+'</td></tr>';}).join('')+'</tbody></table>';
  ready();
})();`);

      serve('/insurance/claims/:id', 'Claim details', `<h1>Claim details</h1>
<dl id="out"></dl>
<section id="adj" aria-labelledby="ah" hidden>
<h2 id="ah">Change status</h2>
<form id="f" novalidate>
<label for="status">New status</label>
<select id="status" name="status"><option value="in-review">in-review</option><option value="approved">approved</option><option value="rejected">rejected</option></select>
<label for="note">Note</label><input id="note" name="note">
<button type="submit">Update status</button>
</form>
<p id="err" role="alert" data-testid="status-error"></p>
</section>
<h2>History</h2>
<div id="hist"></div>`, String.raw`
var id=decodeURIComponent(location.pathname.split('/').pop());
async function load(){
  var r=await api('GET','/claims/'+encodeURIComponent(id));
  if(r.status!==200){document.getElementById('out').innerHTML='<p role="alert" data-testid="claim-error">'+esc((r.data&&r.data.error)||'Could not load')+'</p>';return;}
  var c=r.data;
  document.getElementById('out').innerHTML='<dt>Claim</dt><dd data-testid="claim-id">'+esc(c.id)+'</dd><dt>Policy</dt><dd>'+esc(c.policyId)+'</dd><dt>Type</dt><dd>'+esc(c.type)+'</dd><dt>Amount</dt><dd data-testid="claim-amount">'+money(c.amountCents)+'</dd><dt>Description</dt><dd>'+esc(c.description)+'</dd><dt>Document</dt><dd>'+esc(c.documentId||'none')+'</dd><dt>Status</dt><dd data-testid="claim-status">'+esc(c.status)+'</dd>';
  var h=await api('GET','/claims/'+encodeURIComponent(id)+'/history');
  document.getElementById('hist').innerHTML='<table aria-label="Claim history"><thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Change</th><th>Note</th></tr></thead><tbody>'+h.data.items.map(function(e){return '<tr data-testid="history-row"><td>'+esc(e.at)+'</td><td>'+esc(e.actor||'(none)')+'</td><td>'+esc(e.action)+'</td><td>'+esc((e.from||'-')+' to '+(e.to||'-'))+'</td><td>'+esc(e.note)+'</td></tr>';}).join('')+'</tbody></table>';
}
(async function(){
  var u=await initPage();if(!u)return;
  await load();
  if(u.role==='adjuster'){
    document.getElementById('adj').hidden=false;
    document.getElementById('f').addEventListener('submit',async function(e){
      e.preventDefault();
      var r=await api('PATCH','/claims/'+encodeURIComponent(id)+'/status',{status:document.getElementById('status').value,note:document.getElementById('note').value});
      document.getElementById('err').textContent=r.status===200?'':((r.data&&r.data.error)||'Could not change the status');
      await load();
    });
  }
  ready();
})();`);

      serve('/insurance/audit', 'Audit history', `<h1>Audit history</h1>
<p data-testid="audit-total" id="total"></p>
<div id="out"></div>
<nav aria-label="Pages"><button type="button" id="prev">Previous page</button> <span data-testid="page-info" id="info"></span> <button type="button" id="next">Next page</button></nav>`, String.raw`
var page=1,pages=1;
async function load(){
  var r=await api('GET','/audit?page='+page+'&pageSize=10');
  if(r.status===403){denied('Access denied. This page is for adjusters.');return;}
  var d=r.data;pages=Math.max(1,Math.ceil(d.total/d.pageSize));
  document.getElementById('total').textContent=d.total+' entries';
  document.getElementById('info').textContent='Page '+d.page+' of '+pages;
  document.getElementById('prev').disabled=d.page<=1;document.getElementById('next').disabled=d.page>=pages;
  document.getElementById('out').innerHTML='<table aria-label="Audit entries"><thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Claim</th><th>Change</th></tr></thead><tbody>'+d.items.map(function(e){return '<tr data-testid="audit-row"><td>'+esc(e.at)+'</td><td>'+esc(e.actor||'(none)')+'</td><td>'+esc(e.action)+'</td><td>'+esc(e.claimId||'')+'</td><td>'+esc((e.from||'-')+' to '+(e.to||'-'))+'</td></tr>';}).join('')+'</tbody></table>';
}
(async function(){
  var u=await initPage();if(!u)return;
  document.getElementById('prev').onclick=function(){if(page>1){page--;load();}};
  document.getElementById('next').onclick=function(){if(page<pages){page++;load();}};
  await load();ready();
})();`);
    },
  };
}

export const insuranceLab: LabModule = createInsuranceLab();
