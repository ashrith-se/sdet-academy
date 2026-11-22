export type ApiResult = { status: "ok"; data: string[] } | { status: "error"; message: string };

export function summarise(r: ApiResult): string {
  if (r.status === "ok") return `${r.data.length} items`;
  return `failed: ${r.message}`;
}

export type Shape = { kind: "circle"; r: number } | { kind: "square"; side: number };

export function assertNever(x: never): never {
  throw new Error(`Unhandled case: ${JSON.stringify(x)}`);
}

export function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.r * shape.r;
    case "square":
      return shape.side * shape.side;
    default:
      return assertNever(shape);
  }
}
