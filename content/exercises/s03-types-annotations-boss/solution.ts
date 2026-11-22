export function makeEmail(n: number): string {
  return `user${n}@example.test`;
}

export function minMax(nums: number[]): [number, number] | undefined {
  if (nums.length === 0) return undefined;
  return [Math.min(...nums), Math.max(...nums)];
}

export function lastOf(items: string[]): string | undefined {
  return items.length === 0 ? undefined : items[items.length - 1];
}
