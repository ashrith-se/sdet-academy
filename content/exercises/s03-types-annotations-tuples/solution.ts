export function parseRange(text: string): [number, number] {
  const parts = text.split("-").map(Number);
  return [parts[0], parts[1]];
}

export function describeRange(range: [number, number]): string {
  return `${range[0]} to ${range[1]}`;
}
