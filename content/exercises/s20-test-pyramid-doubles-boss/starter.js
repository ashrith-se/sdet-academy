// This is the order function. It needs three helpers: stock, payment and a mailer.
// You do not edit it. In tests you give it test doubles instead of real services.
export async function placeOrder(deps, order) {
  if (!deps.stock.reserve(order.sku, order.qty)) return { status: 'out-of-stock' };
  const payment = await deps.payment.charge(order.amount);
  if (!payment.ok) return { status: 'payment-failed' };
  deps.mailer.send(order.email, 'Order confirmed');
  return { status: 'confirmed' };
}

// 👉 YOUR TURN, part 1: a FAKE that keeps state. initial looks like { mug: 5 }.
export function makeFakeStock(initial) {
  return {
    reserve(sku, qty) {
      return false;
    },
    left(sku) {
      return 0;
    },
  };
}

// 👉 YOUR TURN, part 1: a STUB. charge() always resolves to { ok: ok }.
export function makeStubPayment(ok) {
  return {
    charge: async () => ({ ok: false }),
  };
}

// 👉 YOUR TURN, part 1: a MOCK. It records every send() call as { to, subject } in calls.
export function makeMockMailer() {
  return {
    calls: [],
    send(to, subject) {},
  };
}

// 👉 YOUR TURN, part 2: write 'double' or 'real' for each part.
export const decisions = {
  'card-payment-gateway': '',
  'own-orders-api-on-localhost': '',
  'email-sending-service': '',
  'own-test-database': '',
  'third-party-weather-widget': '',
};
