// Debug mission: build a table of rows with a loop.
export interface Row {
  name: string;
  email: string;
  terms: boolean;
}

export function buildCases(): Row[] {
  const template: Row = { name: 'Ada Lovelace', email: '', terms: true };
  const rows: Row[] = [];
  for (const email of ['a@example.test', 'b@example.test', 'not-an-email']) {
    rows.push({ ...template, email });
  }
  return rows;
}
