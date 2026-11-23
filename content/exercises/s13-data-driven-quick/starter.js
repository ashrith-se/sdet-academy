// Quick win: a table of test cases for the signup form.
export const cases = [
  { title: 'all fields are good', name: 'Ada Lovelace', email: 'ada@example.test', terms: true, expected: 'accepted' },
  // 👉 YOUR TURN: replace each 'TODO' with 'accepted' or 'rejected'.
  { title: 'terms are not ticked', name: 'Ada Lovelace', email: 'ada@example.test', terms: false, expected: 'TODO' },
  { title: 'the name is empty', name: '', email: 'ada@example.test', terms: true, expected: 'TODO' },
  { title: 'the email has no @', name: 'Ada Lovelace', email: 'ada.example.test', terms: true, expected: 'TODO' },
];
