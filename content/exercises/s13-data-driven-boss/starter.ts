// Mini boss: design a data table for the signup form.
export interface Case {
  title: string;
  name: string;
  email: string;
  terms: boolean;
  expected: 'accepted' | 'rejected';
}

export const cases: Case[] = [
  { title: 'all fields are good', name: 'Ada Lovelace', email: 'ada@example.test', terms: true, expected: 'accepted' },
  { title: 'everything is wrong', name: '', email: 'nope', terms: false, expected: 'rejected' },
  // 👉 YOUR TURN: add four more rows. Each rejected row breaks only ONE rule.
];
