// orderStates.js - cases are { from, event, expected }.
// expected is the NEW state, or 'rejected' when the event is not allowed from that state.
export function cases() {
  return [
    { from: 'created', event: 'pay', expected: 'paid' },
    { from: 'paid', event: 'ship', expected: 'shipped' },
    { from: 'shipped', event: 'deliver', expected: 'delivered' },
    { from: 'created', event: 'cancel', expected: 'cancelled' },
    { from: 'paid', event: 'cancel', expected: 'cancelled' },
    { from: 'shipped', event: 'cancel', expected: 'cancelled' },
    { from: 'cancelled', event: 'pay', expected: 'paid' },
    { from: 'paid', event: 'deliver', expected: 'delivered' },
    { from: 'delivered', event: 'cancel', expected: 'rejected' },
    { from: 'created', event: 'ship', expected: 'rejected' },
  ];
}
