export function cases() {
  return [
    { from: 'created', event: 'pay', expected: 'paid' },
    { from: 'paid', event: 'ship', expected: 'shipped' },
    { from: 'shipped', event: 'deliver', expected: 'delivered' },
    { from: 'created', event: 'cancel', expected: 'cancelled' },
    { from: 'paid', event: 'cancel', expected: 'cancelled' },
    { from: 'shipped', event: 'cancel', expected: 'rejected' },
    { from: 'cancelled', event: 'pay', expected: 'rejected' },
    { from: 'paid', event: 'deliver', expected: 'rejected' },
    { from: 'delivered', event: 'cancel', expected: 'rejected' },
    { from: 'created', event: 'ship', expected: 'rejected' },
  ];
}
