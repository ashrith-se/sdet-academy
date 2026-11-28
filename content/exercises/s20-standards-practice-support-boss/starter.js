// Boss challenge: ownership and support for a small team.
export const folders = ['tests/checkout', 'tests/login', 'tests/search', 'tests/orders', 'tests/payments'];
export const team = [
  { name: 'ana', canSupport: true, leaveWeeks: [3] },
  { name: 'bo', canSupport: true, leaveWeeks: [] },
  { name: 'cy', canSupport: false, leaveWeeks: [] },
  { name: 'di', canSupport: true, leaveWeeks: [1, 2] },
];
// 👉 YOUR TURN: fill in the answer.
export const answer = {
  owners: {},
  supportRota: [],
  supportChannel: '',
  replyHours: 0,
};
