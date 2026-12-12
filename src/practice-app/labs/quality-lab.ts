import type { Request } from 'express';
import type { LabModule } from './index.js';

/**
 * Quality lab (Stage 21): accessibility, internationalisation, responsive layout and visual checks.
 * Pages are rendered by the server (no external network, no new dependencies) so that a planted defect
 * is decided per request from the cookie `mutant` or the header `x-mutant`.
 * Contract: docs/LAB_CONTRACT_QUALITY.md
 */

const BASE_CSS = `
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,sans-serif;font-size:16px;line-height:1.4;color:#111827;background:#fff}
a{color:#1d4ed8}
:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px}
button,input{font:inherit}
`;

const LOGO_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><rect width="48" height="48" rx="8" fill="#1d4ed8"/><text x="24" y="31" font-family="sans-serif" font-size="22" text-anchor="middle" fill="#fff">Q</text></svg>',
  );

function doc(opts: { title: string; lang?: string; dir?: string | null; css: string; body: string; script?: string }): string {
  const dirAttr = opts.dir ? ` dir="${opts.dir}"` : '';
  return `<!doctype html>
<html lang="${opts.lang ?? 'en'}"${dirAttr}>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${opts.title}</title>
<style>${BASE_CSS}${opts.css}</style></head>
<body data-lab-ready="true">
${opts.body}
${opts.script ? `<script>${opts.script}</script>` : ''}
</body></html>`;
}

// ---------------------------------------------------------------- 1. accessibility

function a11yPage(m: Set<string>): string {
  const noLabel = m.has('q-a11y-no-label');
  const divButton = m.has('q-a11y-div-button');
  const noAlt = m.has('q-a11y-no-alt');
  const brokenFocus = m.has('q-a11y-focus-trap-broken');
  const tabOrder = m.has('q-a11y-tab-order');

  const field = (id: string, label: string, type: string, placeholder: string, extra = '') =>
    (noLabel ? '' : `<label for="${id}">${label}</label>`) +
    `<input id="${id}" name="${id}" type="${type}" placeholder="${placeholder}"${extra}>`;

  const submit = divButton
    ? '<div class="btn" id="submit-div" data-testid="submit-button">Create account</div>'
    : `<button type="submit" class="btn"${tabOrder ? ' tabindex="1"' : ''}>Create account</button>`;

  const body = `
<header><a href="/lab.html">Back to labs</a>
<nav aria-label="Main"><a href="#signup-heading">Sign up</a> <a href="#help-section">Help</a></nav></header>
<main>
<h1 id="signup-heading">Create your account</h1>
<img src="${LOGO_SVG}" width="48" height="48"${noAlt ? '' : ' alt="Academy logo"'} data-testid="logo">
<form id="signup" novalidate aria-labelledby="signup-heading">
${field('fullname', 'Full name', 'text', 'Full name', tabOrder ? ' tabindex="2"' : '')}
${field('email', 'Email address', 'email', 'Email address', tabOrder ? ' tabindex="3"' : '')}
${field('password', 'Password', 'password', 'Password', tabOrder ? ' tabindex="4"' : '')}
<div class="row"><input id="terms" name="terms" type="checkbox"><label for="terms">I accept the terms</label></div>
${submit}
</form>
<p id="status" role="status" aria-live="polite" data-testid="form-status"></p>
<section id="help-section" aria-labelledby="help-heading">
<h2 id="help-heading">Need help?</h2>
<button type="button" id="help-open" class="btn">Open help</button>
<p id="help-result" data-testid="help-result"></p>
</section>
</main>
<div id="help-dialog" role="dialog" aria-modal="true" aria-labelledby="help-title" tabindex="-1" hidden>
<h2 id="help-title">Help</h2>
<p>Fill in the form and press Create account.</p>
<button type="button" id="help-contact" class="btn">Contact support</button>
<button type="button" id="help-close" class="btn">Close</button>
</div>`;

  const css = `
header{display:flex;gap:24px;align-items:center;padding:12px 24px;background:#f3f4f6}
main{max-width:480px;padding:24px}
label{display:block;margin-top:12px;font-weight:600}
.row label{display:inline;margin:0 0 0 8px;font-weight:400}
.row{margin-top:12px}
input[type=text],input[type=email],input[type=password]{display:block;width:100%;padding:8px;border:1px solid #4b5563;border-radius:4px}
.btn{display:inline-block;margin-top:16px;padding:8px 16px;border:0;border-radius:4px;background:#1d4ed8;color:#fff;cursor:pointer}
#help-dialog{position:fixed;top:20%;left:50%;transform:translateX(-50%);width:360px;max-width:90vw;padding:24px;background:#fff;border:2px solid #111827;border-radius:8px}
#help-dialog[hidden]{display:none}
`;

  const script = `
const BROKEN_FOCUS = ${brokenFocus ? 'true' : 'false'};
const status = document.getElementById('status');
const form = document.getElementById('signup');
function submitForm() {
  const name = document.getElementById('fullname').value.trim();
  const email = document.getElementById('email').value.trim();
  const pw = document.getElementById('password').value;
  const terms = document.getElementById('terms').checked;
  if (!name || !email || !pw || !terms) { status.textContent = 'Please fill in every field and accept the terms.'; return; }
  if (!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(email)) { status.textContent = 'Enter a valid email address.'; return; }
  status.textContent = 'Account created for ' + email;
}
form.addEventListener('submit', (e) => { e.preventDefault(); submitForm(); });
const divBtn = document.getElementById('submit-div');
if (divBtn) divBtn.addEventListener('click', submitForm);

const dialog = document.getElementById('help-dialog');
const opener = document.getElementById('help-open');
const closeBtn = document.getElementById('help-close');
const contact = document.getElementById('help-contact');
function openDialog() { dialog.hidden = false; closeBtn.focus(); }
function closeDialog() {
  dialog.hidden = true;
  if (BROKEN_FOCUS) { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }
  else opener.focus();
}
opener.addEventListener('click', openDialog);
closeBtn.addEventListener('click', closeDialog);
contact.addEventListener('click', () => { document.getElementById('help-result').textContent = 'Support will contact you.'; });
document.addEventListener('keydown', (e) => {
  if (dialog.hidden) return;
  if (e.key === 'Escape' && !BROKEN_FOCUS) { closeDialog(); return; }
  if (e.key === 'Tab') {
    const items = [contact, closeBtn];
    const i = items.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
    else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
  }
});
`;
  return doc({ title: 'Accessibility lab', css, body, script });
}

// ---------------------------------------------------------------- 2. i18n

type Lang = 'en' | 'de' | 'ar';
const LOCALES: Record<Lang, { locale: string; currency: string; dir: 'ltr' | 'rtl'; name: string; button: string; price: string; released: string; reviewsLabel: string; heading: string; plural: Record<string, string> }> = {
  en: {
    locale: 'en-US', currency: 'USD', dir: 'ltr', name: 'Wireless mouse', button: 'Add to cart', price: 'Price', released: 'Released', reviewsLabel: 'Reviews', heading: 'Product',
    plural: { one: '1 review', other: '{n} reviews' },
  },
  de: {
    locale: 'de-DE', currency: 'EUR', dir: 'ltr', name: 'Kabellose Maus', button: 'In den Warenkorb', price: 'Preis', released: 'Erschienen', reviewsLabel: 'Bewertungen', heading: 'Produkt',
    plural: { one: '1 Bewertung', other: '{n} Bewertungen' },
  },
  ar: {
    locale: 'ar-EG', currency: 'EGP', dir: 'rtl', name: 'ماوس لاسلكي', button: 'أضف إلى السلة', price: 'السعر', released: 'تاريخ الإصدار', reviewsLabel: 'التقييمات', heading: 'المنتج',
    plural: { zero: 'لا توجد تقييمات', one: 'تقييم واحد', two: 'تقييمان', few: '{n} تقييمات', many: '{n} تقييمًا', other: '{n} تقييم' },
  },
};
const PRICE = 1234.5;
const RELEASE = new Date(Date.UTC(2026, 2, 5)); // 5 March 2026, fixed

function i18nPage(m: Set<string>, query: Request['query']): string {
  const raw = typeof query.lang === 'string' ? query.lang : 'en';
  const lang: Lang = raw === 'de' || raw === 'ar' ? raw : 'en';
  const c = LOCALES[lang];
  const countRaw = typeof query.count === 'string' ? Number(query.count) : 3;
  const count = Number.isInteger(countRaw) && countRaw >= 0 && countRaw <= 1000 ? countRaw : 3;

  const price = new Intl.NumberFormat(c.locale, { style: 'currency', currency: c.currency }).format(PRICE);
  const date = m.has('q-i18n-date-format')
    ? '03/05/2026'
    : new Intl.DateTimeFormat(c.locale, { dateStyle: 'long', timeZone: 'UTC' }).format(RELEASE);
  const form = new Intl.PluralRules(c.locale).select(count);
  const reviews = (c.plural[form] ?? c.plural.other!).replace('{n}', new Intl.NumberFormat(c.locale).format(count));
  const button = lang === 'de' && m.has('q-i18n-hardcoded-english') ? 'Add to cart' : c.button;
  const dir = lang === 'ar' && m.has('q-i18n-no-rtl') ? null : c.dir;

  const body = `
<header><a href="/lab.html">Back to labs</a>
<nav aria-label="Language"><a href="/lab/i18n.html?lang=en" hreflang="en">English</a> <a href="/lab/i18n.html?lang=de" hreflang="de">Deutsch</a> <a href="/lab/i18n.html?lang=ar" hreflang="ar">العربية</a></nav></header>
<main>
<p>${c.heading}</p>
<article class="card" aria-labelledby="pname">
<h1 id="pname" data-testid="product-name">${c.name}</h1>
<p>${c.price}: <span data-testid="price">${price}</span></p>
<p>${c.released}: <time data-testid="release-date" datetime="2026-03-05">${date}</time></p>
<p>${c.reviewsLabel}: <span data-testid="review-count">${reviews}</span></p>
<button type="button" class="btn" data-testid="add-to-cart">${button}</button>
</article>
</main>`;
  const css = `
header{display:flex;gap:24px;padding:12px 24px;background:#f3f4f6}
main{max-width:420px;padding:24px}
.card{border:1px solid #4b5563;border-radius:8px;padding:16px}
.btn{padding:8px 16px;border:0;border-radius:4px;background:#1d4ed8;color:#fff}
`;
  return doc({ title: 'Internationalisation lab', lang, dir, css, body });
}

// ---------------------------------------------------------------- 3. responsive

function responsivePage(m: Set<string>): string {
  const noHamburger = m.has('q-resp-menu-missing-mobile');
  const overflow = m.has('q-resp-overflow');
  const orders = [
    ['A-100', 'Ada', '$25.00', 'Shipped'],
    ['A-101', 'Ben', '$40.50', 'Packed'],
    ['A-102', 'Cy', '$12.00', 'New'],
    ['A-103', 'Dee', '$99.99', 'Shipped'],
  ];
  const rows = orders
    .map(
      (r) =>
        `<tr data-testid="order-row"><td data-label="Order">${r[0]}</td><td data-label="Customer">${r[1]}</td><td data-label="Total">${r[2]}</td><td data-label="Status">${r[3]}</td></tr>`,
    )
    .join('\n');
  const body = `
<header>
<a href="/lab.html" class="back">Back to labs</a>
<strong class="brand">Shop</strong>
${noHamburger ? '' : '<button type="button" id="menu-toggle" class="menu-toggle" aria-expanded="false" aria-controls="site-menu">Menu</button>'}
<nav aria-label="Main menu"><ul id="site-menu" data-testid="site-menu">
<li><a href="#orders-heading">Home</a></li><li><a href="#orders-heading">Products</a></li><li><a href="#orders-heading">Orders</a></li><li><a href="#orders-heading">Help</a></li>
</ul></nav>
</header>
<main>
<h1 id="orders-heading">Recent orders</h1>
<table class="orders" data-testid="orders" aria-labelledby="orders-heading">
<thead><tr><th scope="col">Order</th><th scope="col">Customer</th><th scope="col">Total</th><th scope="col">Status</th></tr></thead>
<tbody>
${rows}
</tbody></table>
</main>`;
  const css = `
header{display:flex;gap:16px;align-items:center;justify-content:space-between;padding:12px 16px;background:#f3f4f6;flex-wrap:wrap}
#site-menu{display:flex;gap:16px;list-style:none;margin:0;padding:0}
.menu-toggle{display:none;padding:8px 12px}
main{padding:16px}
table.orders{border-collapse:collapse;width:100%}
.orders th,.orders td{border:1px solid #9ca3af;padding:8px;text-align:left}
@media (max-width:767px){
  .menu-toggle{display:inline-block}
  #site-menu{display:none;flex-direction:column;width:100%}
  #site-menu.open{display:flex}
  nav{width:100%}
  ${
    overflow
      ? 'table.orders{min-width:700px}'
      : `.orders,.orders tbody,.orders tr,.orders td{display:block}
  .orders thead{display:none}
  .orders tr{border:1px solid #4b5563;border-radius:8px;margin-bottom:12px;padding:4px}
  .orders td{border:0;display:flex;justify-content:space-between}
  .orders td::before{content:attr(data-label);font-weight:600}`
  }
  ${noHamburger ? '#menu-toggle{display:none}' : ''}
}
`;
  const script = `
const t = document.getElementById('menu-toggle');
if (t) t.addEventListener('click', () => {
  const menu = document.getElementById('site-menu');
  const open = menu.classList.toggle('open');
  t.setAttribute('aria-expanded', open ? 'true' : 'false');
});
`;
  return doc({ title: 'Responsive lab', css, body, script });
}

// ---------------------------------------------------------------- 4. visual

function visualPage(m: Set<string>): string {
  const shifted = m.has('q-visual-shifted-logo');
  const colour = m.has('q-visual-color-change') ? '#b91c1c' : '#1d4ed8';
  const body = `
<header class="top"><a href="/lab.html">Back to labs</a></header>
<main>
<img class="logo" src="${LOGO_SVG}" width="48" height="48" alt="Academy logo" data-testid="logo">
<h1>Visual lab</h1>
<section class="cards" aria-label="Plans">
<article class="card"><h2>Basic</h2><p>3 projects</p><p class="price">$5</p></article>
<article class="card"><h2>Team</h2><p>20 projects</p><p class="price">$25</p></article>
<article class="card"><h2>Organization</h2><p>Unlimited projects</p><p class="price">$90</p></article>
</section>
<section class="live" aria-label="Live counter">
<p>Live counter: <span id="tick" data-testid="dynamic-region">Ticks: 0</span></p>
</section>
</main>`;
  const css = `
.top{padding:8px 24px;background:#e5e7eb;height:40px}
main{width:760px;padding:24px}
.logo{display:block;width:48px;height:48px;${shifted ? 'margin-left:24px;' : ''}}
h1{font-size:28px;margin:16px 0}
.cards{display:flex;gap:16px}
.card{width:224px;height:140px;border:2px solid ${colour};border-radius:8px;padding:12px}
.card h2{font-size:20px;margin:0 0 8px;color:${colour}}
.card p{margin:0 0 6px}
.price{font-size:24px;font-weight:700}
.live{margin-top:24px;height:32px}
#tick{display:inline-block;width:120px;font-variant-numeric:tabular-nums;background:#fef3c7;padding:2px 6px}
`;
  const script = `
let n = 0;
setInterval(() => { n += 1; document.getElementById('tick').textContent = 'Ticks: ' + n; }, 1000);
`;
  return doc({ title: 'Visual lab', css, body, script });
}

export const qualityLab: LabModule = {
  mutants: {
    'q-a11y-no-label': 'Accessibility page: the sign-up inputs lose their label elements and keep only a placeholder.',
    'q-a11y-div-button': 'Accessibility page: the Create account button is a clickable div with no role and no tabindex.',
    'q-a11y-no-alt': 'Accessibility page: the logo image has no alt attribute.',
    'q-a11y-focus-trap-broken': 'Accessibility page: the help dialog does not return focus when it closes and Escape does nothing.',
    'q-a11y-tab-order': 'Accessibility page: positive tabindex values make the form fields and the button tab in a confusing order.',
    'q-i18n-hardcoded-english': 'Internationalisation page: the German page still shows the English button text.',
    'q-i18n-no-rtl': 'Internationalisation page: the Arabic page has no dir attribute, so it is not right-to-left.',
    'q-i18n-date-format': 'Internationalisation page: the release date uses one numeric format (03/05/2026) in every language.',
    'q-resp-menu-missing-mobile': 'Responsive page: below 768 px there is no menu button and the menu stays hidden.',
    'q-resp-overflow': 'Responsive page: below 768 px the table stays wide and the page scrolls sideways.',
    'q-visual-shifted-logo': 'Visual page: the logo is moved 24 px to the right.',
    'q-visual-color-change': 'Visual page: the card accent colour changes from blue to red.',
  },
  register(app, ctx) {
    const send = (res: import('express').Response, html: string) => {
      res.set('Content-Type', 'text/html; charset=utf-8');
      res.send(html);
    };
    app.get('/lab/a11y-form.html', (req, res) => send(res, a11yPage(ctx.mutants(req))));
    app.get('/lab/i18n.html', (req, res) => send(res, i18nPage(ctx.mutants(req), req.query)));
    app.get('/lab/responsive.html', (req, res) => send(res, responsivePage(ctx.mutants(req))));
    app.get('/lab/visual.html', (req, res) => send(res, visualPage(ctx.mutants(req))));
  },
};
