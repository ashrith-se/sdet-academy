// Quick win: which facts are problems for a framework that must grow?
export const facts = [
  { id: 'F1', text: 'All 300 tests log in with the same shared account.' },
  { id: 'F2', text: 'Each test creates its own user with a unique name.' },
  { id: 'F3', text: 'The suite can run in 4 parts on 4 machines at the same time.' },
  { id: 'F4', text: 'All tests are in one file with 4000 lines.' },
  { id: 'F5', text: 'Test B only passes if test A ran before it.' },
  { id: 'F6', text: 'Each area (login, cart, orders) has its own folder and its own page objects.' },
  { id: 'F7', text: 'The same six login steps are copied into 40 tests.' },
];
// 👉 YOUR TURN: list the ids of the facts that are PROBLEMS.
export const answer = {
  problemIds: [],
};
