import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeFakeStock, makeStubPayment, makeMockMailer, decisions } from './doubles.js';

// The hidden tests use their own copy of the order function, so it cannot be changed.
async function placeOrder(deps, order) {
  if (!deps.stock.reserve(order.sku, order.qty)) return { status: 'out-of-stock' };
  const payment = await deps.payment.charge(order.amount);
  if (!payment.ok) return { status: 'payment-failed' };
  deps.mailer.send(order.email, 'Order confirmed');
  return { status: 'confirmed' };
}

test('the fake stock keeps state between calls', () => {
  const stock = makeFakeStock({ mug: 5 });
  assert.equal(stock.reserve('mug', 3), true, 'reserve("mug", 3) must return true when 5 are in stock.');
  assert.equal(stock.left('mug'), 2, 'After reserving 3 of 5, left("mug") must be 2. The fake must REMEMBER the change. Got ' + stock.left('mug') + '.');
  assert.equal(stock.reserve('mug', 3), false, 'Only 2 are left, so reserving 3 must return false.');
  assert.equal(stock.left('mug'), 2, 'A failed reserve must change nothing. left("mug") must stay 2.');
});

test('the fake stock handles unknown products and does not change the input', () => {
  const initial = { mug: 5 };
  const stock = makeFakeStock(initial);
  assert.equal(stock.reserve('ghost', 1), false, 'An unknown product cannot be reserved. Return false.');
  assert.equal(stock.left('ghost'), 0, 'left() of an unknown product must be 0.');
  stock.reserve('mug', 1);
  assert.equal(initial.mug, 5, 'Do not change the object you were given. Copy it first: { ...initial }.');
  const other = makeFakeStock({ mug: 5 });
  assert.equal(other.left('mug'), 5, 'A second fake must start fresh. Do not share state between fakes.');
});

test('the stub payment gives the same answer for every amount', async () => {
  const yes = makeStubPayment(true);
  const no = makeStubPayment(false);
  assert.deepEqual(await yes.charge(10), { ok: true }, 'makeStubPayment(true).charge() must resolve to { ok: true }.');
  assert.deepEqual(await yes.charge(99999), { ok: true }, 'A stub ignores the amount. It must still answer { ok: true }.');
  assert.deepEqual(await no.charge(10), { ok: false }, 'makeStubPayment(false).charge() must resolve to { ok: false }.');
});

test('the mock mailer records each call', () => {
  const mailer = makeMockMailer();
  assert.deepEqual(mailer.calls, [], 'A new mock has no calls yet.');
  mailer.send('ana@example.test', 'Hello');
  mailer.send('bo@example.test', 'Bye');
  assert.deepEqual(
    mailer.calls,
    [{ to: 'ana@example.test', subject: 'Hello' }, { to: 'bo@example.test', subject: 'Bye' }],
    'Each send(to, subject) must add { to, subject } to calls, in order. Got: ' + JSON.stringify(mailer.calls),
  );
  assert.notEqual(makeMockMailer().calls, mailer.calls, 'Each mock needs its own calls list.');
});

test('the doubles work together with placeOrder', async () => {
  const order = { sku: 'mug', qty: 1, amount: 9, email: 'ana@example.test' };
  const mailer = makeMockMailer();
  const ok = await placeOrder({ stock: makeFakeStock({ mug: 1 }), payment: makeStubPayment(true), mailer }, order);
  assert.equal(ok.status, 'confirmed', 'With stock and a paying stub the order must be confirmed.');
  assert.deepEqual(mailer.calls, [{ to: 'ana@example.test', subject: 'Order confirmed' }], 'A confirmed order must send exactly one mail. Got: ' + JSON.stringify(mailer.calls));

  const mailer2 = makeMockMailer();
  const failed = await placeOrder({ stock: makeFakeStock({ mug: 1 }), payment: makeStubPayment(false), mailer: mailer2 }, order);
  assert.equal(failed.status, 'payment-failed', 'A refusing stub must give payment-failed.');
  assert.equal(mailer2.calls.length, 0, 'No mail may be sent when the payment fails.');

  const empty = await placeOrder({ stock: makeFakeStock({ mug: 0 }), payment: makeStubPayment(true), mailer: makeMockMailer() }, order);
  assert.equal(empty.status, 'out-of-stock', 'Zero stock must give out-of-stock.');
});

test('the decisions: double what you do not control, run your own fast parts for real', () => {
  const truth = {
    'card-payment-gateway': 'double',
    'own-orders-api-on-localhost': 'real',
    'email-sending-service': 'double',
    'own-test-database': 'real',
    'third-party-weather-widget': 'double',
  };
  assert.deepEqual(Object.keys(decisions).sort(), Object.keys(truth).sort(), 'Keep exactly the five names in decisions.');
  for (const [part, want] of Object.entries(truth)) {
    assert.ok(['double', 'real'].includes(decisions[part]), part + ': write exactly "double" or "real". You wrote ' + JSON.stringify(decisions[part]) + '.');
    assert.equal(decisions[part], want, part + ': you chose "' + decisions[part] + '". Think: is it outside your control, paid, or slow? Then double it. Is it your own fast local part? Then run it for real.');
  }
});
