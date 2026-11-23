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
  { title: 'name is empty', name: '', email: 'ada@example.test', terms: true, expected: 'rejected' },
  { title: 'email has no @', name: 'Ada Lovelace', email: 'ada.example.test', terms: true, expected: 'rejected' },
  { title: 'terms not ticked', name: 'Ada Lovelace', email: 'ada@example.test', terms: false, expected: 'rejected' },
  { title: 'shortest valid email', name: 'Ada Lovelace', email: 'a@b.co', terms: true, expected: 'accepted' },
];
