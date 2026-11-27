// This is the order function. It needs three helpers: stock, payment and a mailer.
// You do not edit it. In tests you give it test doubles instead of real services.
export async function placeOrder(deps, order) {
  if (!deps.stock.reserve(order.sku, order.qty)) return { status: 'out-of-stock' };
  const payment = await deps.payment.charge(order.amount);
  if (!payment.ok) return { status: 'payment-failed' };
  deps.mailer.send(order.email, 'Order confirmed');
  return { status: 'confirmed' };
}

export function makeFakeStock(initial) {
  const stock = { ...initial };
  return {
    reserve(sku, qty) {
      if (!(sku in stock) || stock[sku] < qty) return false;
      stock[sku] -= qty;
      return true;
    },
    left(sku) {
      return stock[sku] ?? 0;
    },
  };
}

export function makeStubPayment(ok) {
  return {
    charge: async () => ({ ok }),
  };
}

export function makeMockMailer() {
  const calls = [];
  return {
    calls,
    send(to, subject) {
      calls.push({ to, subject });
    },
  };
}

export const decisions = {
  'card-payment-gateway': 'double',
  'own-orders-api-on-localhost': 'real',
  'email-sending-service': 'double',
  'own-test-database': 'real',
  'third-party-weather-widget': 'double',
};
