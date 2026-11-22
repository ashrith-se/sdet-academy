export function record(sink: string[], line: string): void {
  sink.push(line);
}

export function fail(message: string): never {
  throw new Error(message);
}
