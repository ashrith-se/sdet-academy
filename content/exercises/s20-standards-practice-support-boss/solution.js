// Boss challenge: ownership and support for a small team.
export const folders = ['tests/checkout', 'tests/login', 'tests/search', 'tests/orders', 'tests/payments'];
export const team = [
  { name: 'ana', canSupport: true, leaveWeeks: [3] },
  { name: 'bo', canSupport: true, leaveWeeks: [] },
  { name: 'cy', canSupport: false, leaveWeeks: [] },
  { name: 'di', canSupport: true, leaveWeeks: [1, 2] },
];
export const answer = {
  owners: {
    'tests/checkout': { owner: 'ana', backup: 'bo' },
    'tests/login': { owner: 'ana', backup: 'cy' },
    'tests/search': { owner: 'bo', backup: 'di' },
    'tests/orders': { owner: 'cy', backup: 'ana' },
    'tests/payments': { owner: 'di', backup: 'bo' },
  },
  supportRota: [
    { week: 1, person: 'ana' },
    { week: 2, person: 'bo' },
    { week: 3, person: 'di' },
    { week: 4, person: 'ana' },
  ],
  supportChannel: '#test-help',
  replyHours: 4,
};
