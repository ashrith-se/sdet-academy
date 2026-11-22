export function parseRange(text: string): [number, number] {
  const parts = text.split("-").map(Number);
  return parts;
}

// TODO: type the parameter as a tuple of two numbers
export function describeRange(range): string {
  return `${range[0]} to ${range[1]}`;
}
