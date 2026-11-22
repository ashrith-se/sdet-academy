export function cases() {
  return [
    { from: 'open', event: 'start', expected: 'in-progress' },
    { from: 'in-progress', event: 'resolve', expected: 'resolved' },
    { from: 'resolved', event: 'close', expected: 'closed' },
    { from: 'resolved', event: 'reopen', expected: 'in-progress' },
    { from: 'open', event: 'resolve', expected: 'rejected' },
    { from: 'in-progress', event: 'close', expected: 'rejected' },
    { from: 'closed', event: 'reopen', expected: 'rejected' },
    { from: 'closed', event: 'start', expected: 'rejected' },
    { from: 'open', event: 'close', expected: 'rejected' },
    { from: 'resolved', event: 'start', expected: 'rejected' },
  ];
}
