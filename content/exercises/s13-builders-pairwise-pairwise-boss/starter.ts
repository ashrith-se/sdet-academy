// Boss challenge: pairwise reduction with a greedy rule (best row first).
export type Factors = Record<string, string[]>;
export type Row = Record<string, string>;

// Every combination: the full table.
export function allRows(factors: Factors): Row[] {
  let rows: Row[] = [{}];
  for (const [name, values] of Object.entries(factors)) {
    rows = rows.flatMap((row) => values.map((value) => ({ ...row, [name]: value })));
  }
  return rows;
}

// All pairs of values that one row covers, as text such as "browser=chromium|os=mac".
export function pairsOf(row: Row): string[] {
  const names = Object.keys(row);
  const pairs: string[] = [];
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      pairs.push(`${names[i]}=${row[names[i]]}|${names[j]}=${row[names[j]]}`);
    }
  }
  return pairs;
}

export function pairwise(factors: Factors): Row[] {
  const rows = allRows(factors);
  const needed = new Set(rows.flatMap(pairsOf)); // every pair that must be covered
  const chosen: Row[] = [];
  while (needed.size > 0) {
    let best: Row | undefined;
    let bestScore = 0;
    for (const row of rows) {
      // 👉 YOUR TURN: the score is how many pairs of this row are still in `needed`.
      const score = 0;
      if (score > bestScore) {
        best = row;
        bestScore = score;
      }
    }
    if (!best) break;
    chosen.push(best);
    for (const pair of pairsOf(best)) needed.delete(pair);
  }
  return chosen;
}
