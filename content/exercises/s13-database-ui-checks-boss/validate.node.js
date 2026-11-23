import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { findLatestOrder } from './verify.js';

const base = process.env.PRACTICE_URL ?? '';
const json = { 'content-type': 'application/json' };

function makeDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE);
    CREATE TABLE orders (seq INTEGER PRIMARY KEY AUTOINCREMENT, order_id TEXT NOT NULL, user_id INTEGER NOT NULL REFERENCES users(id), total REAL NOT NULL, status TEXT NOT NULL);
    INSERT INTO users (id, email) VALUES (1, 'user@example.test'), (2, 'admin@example.test');
  `);
  return db;
}

async function placeOrder(token, productId, qty) {
  const auth = { ...json, authorization: `Bearer ${token}` };
  await fetch(`${base}/api/cart`, { method: 'POST', headers: auth, body: JSON.stringify({ productId, qty }) });
  const res = await fetch(`${base}/api/orders`, { method: 'POST', headers: auth, body: '{}' });
  return res.json();
}

test('an unknown email has no order', () => {
  assert.equal(findLatestOrder(makeDb(), 'nobody@example.test'), undefined, 'No order matches, so the answer must be undefined.');
});

test('the newest order is returned for the right user only', () => {
  const db = makeDb();
  const add = db.prepare('INSERT INTO orders (order_id, user_id, total, status) VALUES (?, ?, ?, ?)');
  add.run('ORD-1', 1, 10, 'Placed');
  add.run('ORD-2', 2, 99, 'Placed');
  add.run('ORD-3', 1, 20, 'Placed');
  const latest = findLatestOrder(db, 'user@example.test');
  assert.deepEqual(latest, { orderId: 'ORD-3', total: 20, status: 'Placed' }, 'The newest order of user@example.test is ORD-3 with total 20. Check the WHERE filter and the join.');
});

test('the saved total equals the total the orders page shows', async () => {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const login = await fetch(`${base}/api/login`, { method: 'POST', headers: json, body: JSON.stringify({ email: 'user@example.test', password: 'Password123!' }) });
  const { token } = await login.json();
  const db = makeDb();
  const add = db.prepare('INSERT INTO orders (order_id, user_id, total, status) VALUES (?, 1, ?, ?)');
  // Place two real orders. Copy what the shop answered into our database.
  for (const [productId, qty] of [[5, 2], [1, 1]]) {
    const order = await placeOrder(token, productId, qty);
    add.run(order.id, order.total, order.status);
  }
  const stored = findLatestOrder(db, 'user@example.test');
  const page = await fetch(`${base}/api/orders`, { headers: { authorization: `Bearer ${token}` } });
  const shown = (await page.json()).orders.at(-1);
  assert.equal(stored.orderId, shown.id, 'The newest stored order should be the newest order on the page.');
  assert.equal(stored.total, shown.total, `The database says ${stored.total} but the orders page shows ${shown.total}. The UI and the database disagree: there is a bug.`);
});
