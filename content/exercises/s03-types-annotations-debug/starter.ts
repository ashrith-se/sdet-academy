export const scores: number[] = [90, "85", 70];

export function addScore(list: number[], s: string): number {
  list.push(s);
  return list.length;
}

export const point: [number, number] = [3];
