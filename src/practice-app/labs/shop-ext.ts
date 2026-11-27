import type { Express, Request, Response } from 'express';
import type { LabModule } from './index.js';
import { PRODUCTS } from '../products.js';

/**
 * Shop extension (Project 3): the parts the first shop did not have.
 * Product filters (category, price, sort), a product page, checkout with a delivery address,
 * an order confirmation page and a separate order history for orders placed here.
 * It reads the existing cart through the existing /api/cart (same login) and does not change any existing page or API.
 * Contract: docs/LAB_CONTRACT_SHOP_EXT.md
 */

const COUNTRIES = ['US', 'GB', 'DE', 'IN', 'AU'];
const CATEGORIES = ['books', 'gadgets', 'toys', 'garden'];
const FREE_SHIPPING_FROM = 50;
const SHIPPING_FEE = 5;

interface Address {
  fullName: string;
  street: string;
  city: string;
  postcode: string;
  country: string;
}
interface ExtOrder {
  id: string;
  email: string;
  items: Array<{ productId: number; name: string; qty: number; price: number }>;
  subtotal: number;
  shipping: number;
  total: number;
  address: Address;
  status: string;
  date: string;
}
interface Result {
  status: number;
  body: unknown;
}

const money = (n: number) => Math.round(n * 100) / 100;

const CSS = `
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,sans-serif;font-size:16px;line-height:1.4;color:#111827;background:#fff}
a{color:#1d4ed8}
header{display:flex;flex-wrap:wrap;gap:16px;align-items:center;padding:12px 24px;background:#f3f4f6}
main{max-width:980px;padding:16px 24px}
label{display:block;margin-top:10px;font-weight:600}
input,select{font:inherit;padding:6px;border:1px solid #4b5563;border-radius:4px;min-width:200px}
.btn{font:inherit;margin-top:10px;padding:6px 14px;border:0;border-radius:4px;background:#1d4ed8;color:#fff;cursor:pointer}
.btn.secondary{background:#4b5563}
.btn[disabled]{opacity:.5;cursor:not-allowed}
.toolbar{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end}
.cards{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
.card{border:1px solid #d1d5db;border-radius:6px;padding:10px}
table{border-collapse:collapse;width:100%;margin-top:12px}
th,td{border:1px solid #d1d5db;padding:6px 8px;text-align:left}
.err{display:block;color:#b91c1c;min-height:1.2em}
`;

const COMMON_JS = String.raw`
var $ = function (id) { return document.getElementById(id); };
async function api(path, opts) {
  var r = await fetch(path, opts);
  var body = null;
  try { body = await r.json(); } catch (e) { body = null; }
  return { status: r.status, body: body };
}
function el(tag, attrs, text) {
  var e = document.createElement(tag);
  for (var k in (attrs || {})) e.setAttribute(k, attrs[k]);
  if (text !== undefined) e.textContent = text;
  return e;
}
var usd = function (n) { return '$' + Number(n).toFixed(2); };
var JSONH = { 'content-type': 'application/json' };
async function showWho() {
  var r = await api('/api/me');
  if (r.status === 200) { $('who').textContent = 'Signed in as ' + r.body.email; return true; }
  $('who').textContent = 'Signed out';
  return false;
}
$('demo-login').addEventListener('click', async function () {
  await api('/api/login', { method: 'POST', headers: JSONH, body: JSON.stringify({ email: 'user@example.test', password: 'Password123!' }) });
  location.reload();
});
`;

function doc(title: string, body: string, script: string): string {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><style>${CSS}</style></head>
<body data-lab-ready="true">
<header><a href="/lab.html">Back to labs</a><strong>Shop extras</strong>
<nav aria-label="Shop"><a href="/shop/products.html">Find products</a> <a href="/shop/checkout.html">Checkout</a> <a href="/shop/orders.html">My shop orders</a></nav>
<span id="who" role="status" data-testid="who">Checking sign in</span>
<button type="button" class="btn secondary" id="demo-login" style="margin:0">Sign in as demo user</button></header>
<main>
${body}
</main>
<script>${COMMON_JS}
${script}</script>
</body></html>`;
}

const catOptions = CATEGORIES.map((c) => `<option value="${c}">${c}</option>`).join('');
const countryOptions = COUNTRIES.map((c) => `<option value="${c}">${c}</option>`).join('');

const PRODUCTS_PAGE = doc(
  'Find products',
  `<h1>Find products</h1>
<form id="filters" class="toolbar" role="search" aria-label="Product filters">
<div><label for="q">Search products</label><input id="q" type="search" data-testid="search-input"></div>
<div><label for="category">Category</label><select id="category"><option value="">All categories</option>${catOptions}</select></div>
<div><label for="min">Minimum price</label><input id="min" type="text" inputmode="decimal"></div>
<div><label for="max">Maximum price</label><input id="max" type="text" inputmode="decimal"></div>
<div><label for="sort">Sort</label><select id="sort"><option value="name:asc">Name A to Z</option><option value="price:asc">Price low to high</option><option value="price:desc">Price high to low</option></select></div>
<button type="submit" class="btn">Apply filters</button>
<button type="button" class="btn secondary" id="clear">Clear filters</button>
</form>
<p id="filter-error" role="alert" class="err" data-testid="filter-error"></p>
<p id="count" data-testid="result-count" aria-live="polite"></p>
<p id="msg" role="status" data-testid="list-message"></p>
<ul class="cards" id="cards" aria-label="Product results" data-testid="product-list"></ul>
<nav aria-label="Pagination"><button type="button" class="btn" id="prev">Previous</button> <span id="page-info" data-testid="page-info"></span> <button type="button" class="btn" id="next">Next</button></nav>`,
  String.raw`
var page = 1;
async function load() {
  var p = new URLSearchParams({ page: String(page), pageSize: '8' });
  if ($('q').value.trim()) p.set('q', $('q').value.trim());
  if ($('category').value) p.set('category', $('category').value);
  if ($('min').value.trim()) p.set('minPrice', $('min').value.trim());
  if ($('max').value.trim()) p.set('maxPrice', $('max').value.trim());
  var s = $('sort').value.split(':'); p.set('sort', s[0]); p.set('order', s[1]);
  var r = await api('/api/shop/products?' + p);
  $('filter-error').textContent = '';
  if (r.status === 400) { $('filter-error').textContent = Object.values(r.body.fields).join('. '); return; }
  var d = r.body, pages = Math.max(1, Math.ceil(d.total / d.pageSize));
  $('count').textContent = d.total + ' products found';
  $('page-info').textContent = 'Page ' + d.page + ' of ' + pages;
  $('prev').disabled = page <= 1; $('next').disabled = page >= pages;
  $('cards').replaceChildren.apply($('cards'), d.items.map(function (x) {
    var li = el('li', { 'class': 'card', 'data-testid': 'product-card-' + x.id });
    li.appendChild(el('h3')).appendChild(el('a', { href: '/shop/product.html?id=' + x.id }, x.name));
    li.appendChild(el('p', { 'data-testid': 'card-category-' + x.id }, x.category));
    li.appendChild(el('p', { 'data-testid': 'card-price-' + x.id }, usd(x.price)));
    var b = el('button', { type: 'button', 'class': 'btn', 'aria-label': 'Add ' + x.name + ' to cart' }, 'Add to cart');
    b.addEventListener('click', async function () {
      var a = await api('/api/cart', { method: 'POST', headers: JSONH, body: JSON.stringify({ productId: x.id }) });
      $('msg').textContent = a.status === 201 ? x.name + ' was added to your cart.' : 'Please sign in first.';
    });
    li.appendChild(b);
    return li;
  }));
}
$('filters').addEventListener('submit', function (e) { e.preventDefault(); page = 1; load(); });
$('clear').addEventListener('click', function () { $('q').value = ''; $('category').value = ''; $('min').value = ''; $('max').value = ''; $('sort').value = 'name:asc'; page = 1; load(); });
$('prev').addEventListener('click', function () { page--; load(); });
$('next').addEventListener('click', function () { page++; load(); });
showWho(); load();`,
);

const PRODUCT_PAGE = doc(
  'Product',
  `<h1 id="p-name" data-testid="product-name">Product</h1>
<p id="p-error" role="alert" class="err" data-testid="product-error"></p>
<section id="p-box" aria-label="Product details" hidden>
<p>Category: <span id="p-category" data-testid="product-category"></span></p>
<p>Price: <span id="p-price" data-testid="product-price"></span></p>
<p id="p-stock" data-testid="product-stock"></p>
<label for="qty">Quantity</label><input id="qty" type="number" min="1" max="99" value="1">
<button type="button" class="btn" id="add">Add to cart</button>
</section>
<p id="cart-message" role="status" data-testid="cart-message"></p>
<p>Items in cart: <span id="cart-count" data-testid="cart-count">0</span> | <a href="/shop/checkout.html">Go to checkout</a> | <a href="/shop/products.html">Back to results</a></p>`,
  String.raw`
var pid = new URLSearchParams(location.search).get('id');
async function refreshCart() {
  var c = await api('/api/cart');
  $('cart-count').textContent = c.status === 200 ? String(c.body.count) : '0';
}
async function init() {
  await showWho(); await refreshCart();
  var r = await api('/api/shop/products/' + encodeURIComponent(pid || ''));
  if (r.status !== 200) { $('p-name').textContent = 'Product not found'; $('p-error').textContent = 'This product does not exist.'; return; }
  var p = r.body;
  document.title = p.name;
  $('p-name').textContent = p.name;
  $('p-category').textContent = p.category;
  $('p-price').textContent = usd(p.price);
  $('p-stock').textContent = p.stock > 0 ? 'In stock (' + p.stock + ' left)' : 'Out of stock';
  $('add').disabled = p.stock < 1;
  $('p-box').hidden = false;
  $('add').addEventListener('click', async function () {
    var qty = Number($('qty').value);
    var a = await api('/api/cart', { method: 'POST', headers: JSONH, body: JSON.stringify({ productId: p.id, qty: qty }) });
    if (a.status === 201) { $('cart-message').textContent = 'Added ' + qty + ' x ' + p.name + ' to your cart.'; $('cart-count').textContent = String(a.body.count); }
    else if (a.status === 401) $('cart-message').textContent = 'Please sign in first.';
    else $('cart-message').textContent = 'Quantity must be a whole number from 1 to 99.';
  });
}
init();`,
);

const CHECKOUT_PAGE = doc(
  'Checkout',
  `<h1>Checkout</h1>
<section aria-labelledby="sum-h"><h2 id="sum-h">Order summary</h2>
<ul id="items" aria-label="Order items" data-testid="checkout-items"></ul>
<p>Subtotal: <span id="subtotal" data-testid="subtotal">$0.00</span></p>
<p>Shipping: <span id="shipping" data-testid="shipping">$0.00</span></p>
<p>Total: <strong id="total" data-testid="checkout-total">$0.00</strong></p>
<p id="empty" data-testid="empty-cart" hidden>Your cart is empty. <a href="/shop/products.html">Find products</a></p></section>
<form id="address-form" novalidate aria-labelledby="addr-h"><h2 id="addr-h">Delivery address</h2>
<label for="fullName">Full name</label><input id="fullName" name="fullName" type="text" autocomplete="off"><span class="err" id="err-fullName" role="alert" data-testid="error-fullName"></span>
<label for="street">Street address</label><input id="street" name="street" type="text" autocomplete="off"><span class="err" id="err-street" role="alert" data-testid="error-street"></span>
<label for="city">City</label><input id="city" name="city" type="text" autocomplete="off"><span class="err" id="err-city" role="alert" data-testid="error-city"></span>
<label for="postcode">Postcode</label><input id="postcode" name="postcode" type="text" autocomplete="off"><span class="err" id="err-postcode" role="alert" data-testid="error-postcode"></span>
<label for="country">Country</label><select id="country" name="country"><option value="">Choose a country</option>${countryOptions}</select><span class="err" id="err-country" role="alert" data-testid="error-country"></span>
<button type="submit" class="btn" id="place">Place order</button>
</form>
<p id="checkout-message" role="status" data-testid="checkout-message"></p>`,
  String.raw`
var FIELDS = ['fullName', 'street', 'city', 'postcode', 'country'];
var checkoutId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'c' + Math.random().toString(36).slice(2);
async function loadSummary() {
  var signed = await showWho();
  if (!signed) { $('checkout-message').textContent = 'Please sign in first.'; $('place').disabled = true; return; }
  var r = await api('/api/shop/checkout/preview');
  if (r.status !== 200) return;
  var d = r.body;
  $('items').replaceChildren.apply($('items'), d.items.map(function (i) { return el('li', { 'data-testid': 'checkout-item-' + i.productId }, i.name + ' x' + i.qty + ' = ' + usd(i.price * i.qty)); }));
  $('subtotal').textContent = usd(d.subtotal);
  $('shipping').textContent = usd(d.shipping);
  $('total').textContent = usd(d.total);
  $('empty').hidden = d.items.length > 0;
  $('place').disabled = d.items.length === 0;
}
$('address-form').addEventListener('submit', async function (e) {
  e.preventDefault();
  FIELDS.forEach(function (f) { $('err-' + f).textContent = ''; });
  $('checkout-message').textContent = '';
  var address = {}; FIELDS.forEach(function (f) { address[f] = $(f).value; });
  var r = await api('/api/shop/checkout', { method: 'POST', headers: JSONH, body: JSON.stringify({ checkoutId: checkoutId, address: address }) });
  if (r.status === 200 || r.status === 201) { location.href = '/shop/confirmation.html?order=' + encodeURIComponent(r.body.id); return; }
  if (r.status === 422 && r.body.fields) {
    FIELDS.forEach(function (f) { if (r.body.fields[f]) $('err-' + f).textContent = r.body.fields[f]; });
    $('checkout-message').textContent = 'Please fix the address and try again.';
  } else if (r.status === 400) $('checkout-message').textContent = 'Your cart is empty.';
  else if (r.status === 401) $('checkout-message').textContent = 'Please sign in first.';
  else $('checkout-message').textContent = 'The order could not be placed.';
});
loadSummary();`,
);

const CONFIRM_PAGE = doc(
  'Order confirmation',
  `<h1 id="c-title">Order confirmation</h1>
<p id="c-error" role="alert" class="err" data-testid="confirmation-error"></p>
<section id="c-box" aria-label="Order details" hidden>
<p>Thank you for your order.</p>
<p>Order number: <strong id="c-id" data-testid="order-id"></strong></p>
<p>Status: <span id="c-status" data-testid="order-status"></span></p>
<ul id="c-items" aria-label="Ordered items" data-testid="order-items"></ul>
<p>Subtotal: <span id="c-sub" data-testid="order-subtotal"></span></p>
<p>Shipping: <span id="c-ship" data-testid="order-shipping"></span></p>
<p>Total: <strong id="c-total" data-testid="order-total"></strong></p>
<h2>Delivery address</h2><p id="c-addr" data-testid="order-address"></p>
</section>
<p><a href="/shop/orders.html">See my shop orders</a></p>`,
  String.raw`
async function init() {
  await showWho();
  var id = new URLSearchParams(location.search).get('order') || '';
  var r = await api('/api/shop/orders/' + encodeURIComponent(id));
  if (r.status !== 200) { $('c-error').textContent = 'We could not find this order.'; return; }
  var o = r.body;
  $('c-id').textContent = o.id; $('c-status').textContent = o.status;
  $('c-items').replaceChildren.apply($('c-items'), o.items.map(function (i) { return el('li', {}, i.name + ' x' + i.qty + ' = ' + usd(i.price * i.qty)); }));
  $('c-sub').textContent = usd(o.subtotal); $('c-ship').textContent = usd(o.shipping); $('c-total').textContent = usd(o.total);
  $('c-addr').textContent = [o.address.fullName, o.address.street, o.address.city, o.address.postcode, o.address.country].join(', ');
  $('c-box').hidden = false;
}
init();`,
);

const ORDERS_PAGE = doc(
  'My shop orders',
  `<h1>My shop orders</h1>
<p id="o-count" data-testid="order-count" aria-live="polite"></p>
<p id="o-msg" role="status" data-testid="orders-message"></p>
<table aria-label="Shop orders table"><thead><tr><th>Order</th><th>Date</th><th>Status</th><th>Items</th><th>Total</th></tr></thead><tbody id="o-rows" data-testid="shop-orders-list"></tbody></table>`,
  String.raw`
async function init() {
  if (!(await showWho())) { $('o-msg').textContent = 'Please sign in first.'; return; }
  var r = await api('/api/shop/orders');
  if (r.status !== 200) { $('o-msg').textContent = 'Could not load orders.'; return; }
  $('o-count').textContent = r.body.orders.length + ' orders';
  $('o-rows').replaceChildren.apply($('o-rows'), r.body.orders.map(function (o) {
    var tr = el('tr', { 'data-testid': 'order-row-' + o.id });
    var td = el('td'); td.appendChild(el('a', { href: '/shop/confirmation.html?order=' + encodeURIComponent(o.id) }, o.id)); tr.appendChild(td);
    [o.date, o.status, String(o.items.reduce(function (n, i) { return n + i.qty; }, 0)), usd(o.total)].forEach(function (t) { tr.appendChild(el('td', {}, t)); });
    return tr;
  }));
}
init();`,
);

// ------------------------------------------------------------------ module

export const shopExt: LabModule = {
  mutants: {
    'shop-filter-price-ignored': 'The minimum and maximum price filters are ignored.',
    'shop-sort-price-reversed': 'Sorting by price gives the opposite order.',
    'shop-product-page-wrong-price': 'The product page shows the price rounded down to whole dollars.',
    'shop-address-no-validation': 'Checkout accepts an empty or invalid delivery address.',
    'shop-confirmation-wrong-total': 'The order confirmation shows a total one dollar too high.',
    'shop-checkout-double-submit': 'Sending checkout twice creates two orders and keeps the cart.',
    'shop-history-missing-order': 'The newest order is missing from the order history.',
  },
  register(app: Express, ctx) {
    let orders: ExtOrder[] = [];
    let inflight = new Map<string, Promise<Result>>();
    ctx.onReset(() => {
      orders = [];
      inflight = new Map();
    });

    const err = (res: Response, status: number, error: string, code: string, fields?: Record<string, string>) => {
      res.status(status).json(fields ? { error, code, fields } : { error, code });
    };
    const needUser = (req: Request, res: Response) => {
      const u = ctx.identify(req);
      if (!u) err(res, 401, 'Unauthorized', 'UNAUTHORIZED');
      return u;
    };

    /** Reads the cart through the existing API with the caller's own login. */
    async function readCart(req: Request): Promise<{ items: ExtOrder['items']; total: number } | undefined> {
      const headers: Record<string, string> = {};
      if (req.headers.authorization) headers.authorization = req.headers.authorization;
      if (req.headers.cookie) headers.cookie = req.headers.cookie;
      try {
        const r = await fetch(`http://127.0.0.1:${req.socket.localPort}/api/cart`, { headers });
        if (!r.ok) return undefined;
        const c = (await r.json()) as { items: ExtOrder['items']; total: number };
        return c;
      } catch {
        return undefined;
      }
    }
    async function clearCart(req: Request, items: ExtOrder['items']): Promise<void> {
      const headers: Record<string, string> = {};
      if (req.headers.authorization) headers.authorization = req.headers.authorization;
      if (req.headers.cookie) headers.cookie = req.headers.cookie;
      for (const i of items) {
        await fetch(`http://127.0.0.1:${req.socket.localPort}/api/cart/${i.productId}`, { method: 'DELETE', headers }).catch(() => undefined);
      }
    }
    const shippingFor = (subtotal: number) => (subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE);

    const validateAddress = (raw: unknown): Record<string, string> => {
      const a = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
      const s = (k: string) => (typeof a[k] === 'string' ? (a[k] as string).trim() : '');
      const f: Record<string, string> = {};
      const fullName = s('fullName');
      if (fullName.length < 2 || fullName.length > 60) f.fullName = 'Full name must be 2 to 60 characters long';
      const street = s('street');
      if (street.length < 3 || street.length > 80) f.street = 'Street address must be 3 to 80 characters long';
      const city = s('city');
      if (city.length < 2 || city.length > 60) f.city = 'City must be 2 to 60 characters long';
      if (!/^[A-Za-z0-9][A-Za-z0-9 -]{2,8}[A-Za-z0-9]$/.test(s('postcode'))) f.postcode = 'Postcode must be 4 to 10 letters, digits, spaces or dashes';
      if (!COUNTRIES.includes(s('country'))) f.country = 'Choose a country';
      return f;
    };

    // pages
    const page = (html: string) => (_req: Request, res: Response) => {
      res.type('html').send(html);
    };
    app.get('/shop/products.html', page(PRODUCTS_PAGE));
    app.get('/shop/product.html', page(PRODUCT_PAGE));
    app.get('/shop/checkout.html', page(CHECKOUT_PAGE));
    app.get('/shop/confirmation.html', page(CONFIRM_PAGE));
    app.get('/shop/orders.html', page(ORDERS_PAGE));

    // product search with filters
    app.get('/api/shop/products', (req, res) => {
      const m = ctx.mutants(req);
      const qp = req.query;
      const str = (k: string) => (typeof qp[k] === 'string' ? (qp[k] as string).trim() : '');
      const fields: Record<string, string> = {};
      const price = (k: string): number | undefined => {
        const raw = str(k);
        if (!raw) return undefined;
        const n = /^\d+(\.\d{1,2})?$/.test(raw) ? Number(raw) : NaN;
        if (Number.isNaN(n)) {
          fields[k] = `${k} must be a number such as 10 or 12.50`;
          return undefined;
        }
        return n;
      };
      const min = price('minPrice');
      const max = price('maxPrice');
      if (min !== undefined && max !== undefined && min > max) fields.minPrice = 'minPrice must not be higher than maxPrice';
      const sort = str('sort') || 'id';
      const order = str('order') || 'asc';
      if (!['id', 'name', 'price'].includes(sort)) fields.sort = 'sort must be id, name or price';
      if (order !== 'asc' && order !== 'desc') fields.order = 'order must be asc or desc';
      const num = (k: string, def: number, lo: number, hi: number) => {
        if (qp[k] === undefined) return def;
        const n = /^\d+$/.test(str(k)) ? Number(str(k)) : NaN;
        if (Number.isNaN(n) || n < lo || n > hi) {
          fields[k] = `${k} must be a whole number from ${lo} to ${hi}`;
          return def;
        }
        return n;
      };
      const pg = num('page', 1, 1, 100000);
      const pageSize = num('pageSize', 8, 1, 50);
      if (Object.keys(fields).length > 0) {
        err(res, 400, 'Invalid query', 'INVALID_QUERY', fields);
        return;
      }
      const q = str('q').toLowerCase();
      const category = str('category');
      let list = [...PRODUCTS];
      if (q) list = list.filter((p) => p.name.toLowerCase().includes(q));
      if (category) list = list.filter((p) => p.category === category);
      if (!m.has('shop-filter-price-ignored')) {
        if (min !== undefined) list = list.filter((p) => p.price >= min);
        if (max !== undefined) list = list.filter((p) => p.price <= max);
      }
      const reversed = m.has('shop-sort-price-reversed') && sort === 'price';
      const dir = (order === 'desc' ? -1 : 1) * (reversed ? -1 : 1);
      list.sort((a, b) => {
        const cmp = sort === 'name' ? a.name.localeCompare(b.name, 'en') : sort === 'price' ? a.price - b.price : a.id - b.id;
        return cmp !== 0 ? cmp * dir : a.id - b.id;
      });
      res.json({ items: list.slice((pg - 1) * pageSize, pg * pageSize), total: list.length, page: pg, pageSize });
    });

    app.get('/api/shop/products/:id', (req, res) => {
      const p = /^\d+$/.test(req.params.id) ? PRODUCTS.find((x) => x.id === Number(req.params.id)) : undefined;
      if (!p) {
        err(res, 404, 'Product not found', 'PRODUCT_NOT_FOUND');
        return;
      }
      res.json({ ...p, price: ctx.mutants(req).has('shop-product-page-wrong-price') ? Math.floor(p.price) : p.price });
    });

    // checkout
    app.get('/api/shop/checkout/preview', async (req, res) => {
      if (!needUser(req, res)) return;
      const cart = await readCart(req);
      const subtotal = money(cart?.total ?? 0);
      const shipping = cart && cart.items.length > 0 ? shippingFor(subtotal) : 0;
      res.json({ items: cart?.items ?? [], subtotal, shipping, total: money(subtotal + shipping) });
    });

    async function placeOrder(req: Request, email: string, m: Set<string>): Promise<Result> {
      const b = (req.body ?? {}) as { address?: unknown };
      const cart = await readCart(req);
      if (!cart || cart.items.length === 0) return { status: 400, body: { error: 'Cart is empty', code: 'CART_EMPTY' } };
      if (!m.has('shop-address-no-validation')) {
        const fields = validateAddress(b.address);
        if (Object.keys(fields).length > 0) return { status: 422, body: { error: 'Validation failed', code: 'VALIDATION_ERROR', fields } };
      }
      const a = (b.address && typeof b.address === 'object' ? b.address : {}) as Record<string, unknown>;
      const s = (k: string) => (typeof a[k] === 'string' ? (a[k] as string).trim() : '');
      const subtotal = money(cart.total);
      const shipping = shippingFor(subtotal);
      const order: ExtOrder = {
        id: `SHOP-${orders.length + 5001}`,
        email,
        items: cart.items,
        subtotal,
        shipping,
        total: money(subtotal + shipping),
        address: { fullName: s('fullName'), street: s('street'), city: s('city'), postcode: s('postcode'), country: s('country') },
        status: 'Confirmed',
        date: '2026-03-' + String((orders.length % 28) + 1).padStart(2, '0'),
      };
      orders.push(order);
      if (!m.has('shop-checkout-double-submit')) await clearCart(req, cart.items);
      return { status: 201, body: order };
    }

    app.post('/api/shop/checkout', async (req, res) => {
      const u = needUser(req, res);
      if (!u) return;
      const m = ctx.mutants(req);
      const rawId = (req.body as { checkoutId?: unknown } | undefined)?.checkoutId;
      const checkoutId = typeof rawId === 'string' && rawId.length > 0 && rawId.length <= 64 ? rawId : undefined;
      const key = checkoutId ? `${u.email}|${checkoutId}` : undefined;
      if (key && !m.has('shop-checkout-double-submit')) {
        const seen = inflight.get(key);
        if (seen) {
          const r = await seen;
          res.status(r.status === 201 ? 200 : r.status).json(r.body);
          return;
        }
      }
      const run = placeOrder(req, u.email, m);
      if (key && !m.has('shop-checkout-double-submit')) inflight.set(key, run);
      const r = await run;
      if (key && r.status !== 201) inflight.delete(key);
      res.status(r.status).json(r.body);
    });

    // orders
    app.get('/api/shop/orders', (req, res) => {
      const u = needUser(req, res);
      if (!u) return;
      let mine = orders.filter((o) => o.email === u.email).reverse();
      if (ctx.mutants(req).has('shop-history-missing-order')) mine = mine.slice(1);
      res.json({ orders: mine });
    });
    app.get('/api/shop/orders/:id', (req, res) => {
      const u = needUser(req, res);
      if (!u) return;
      const o = orders.find((x) => x.id === req.params.id && x.email === u.email);
      if (!o) {
        err(res, 404, 'Order not found', 'ORDER_NOT_FOUND');
        return;
      }
      res.json(ctx.mutants(req).has('shop-confirmation-wrong-total') ? { ...o, total: money(o.total + 1) } : o);
    });
  },
};
