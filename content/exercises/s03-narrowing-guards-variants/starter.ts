export type ApiResult = { status: "ok"; data: string[] } | { status: "error"; message: string };

export function summarise(r: ApiResult): string {
  // TODO: check r.status first
  return `${r.data.length} items`;
}

export type Shape = { kind: "circle"; r: number } | { kind: "square"; side: number };

export function assertNever(x: never): never {
  throw new Error(`Unhandled case: ${JSON.stringify(x)}`);
}

export function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.r * shape.r;
    default:
      return assertNever(shape);
  }
}
