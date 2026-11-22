export interface Row {
  name: string;
  score?: number;
}

export function averageScore(rows: Row[]): number {
  let total = 0;
  let count = 0;
  for (const r of rows) {
    if (r.score !== undefined) {
      total += r.score;
      count += 1;
    }
  }
  return count === 0 ? 0 : total / count;
}

export function topName(rows: Row[]): string {
  let best = "";
  let bestScore = -Infinity;
  for (const r of rows) {
    if (r.score !== undefined && r.score > bestScore) {
      best = r.name;
      bestScore = r.score;
    }
  }
  return best;
}
