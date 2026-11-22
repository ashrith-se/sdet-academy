export interface Row {
  name: string;
  score?: number;
}

export function averageScore(rows: Row[]): number {
  const total = rows.reduce((sum, r) => sum + r.score, 0);
  return total / rows.length;
}

export function topName(rows: Row[]): string {
  return rows.sort((a, b) => b.score - a.score)[0].name;
}
