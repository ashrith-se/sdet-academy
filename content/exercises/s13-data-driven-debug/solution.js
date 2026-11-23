// Debug mission: build a table of rows with a loop.
export function buildCases() {
  const template = { name: 'Ada Lovelace', email: '', terms: true };
  const rows = [];
  for (const email of ['a@example.test', 'b@example.test', 'not-an-email']) {
    rows.push({ ...template, email });
  }
  return rows;
}
