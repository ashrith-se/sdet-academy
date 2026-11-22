export function record(sink: string[], line: string): void {
  sink.push(line);
  return line;
}

export function fail(message: string): never {
  // TODO: a never-returning function must end by throwing
}
