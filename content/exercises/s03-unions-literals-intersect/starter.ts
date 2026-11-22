export type Named = { name: string };
export type Stamped = { createdAt: number };

export function stamp(n: Named, now: number): Named & Stamped {
  return n;
}

// TODO: "<name> @ <createdAt>"
export function label(item: Named & Stamped): string {
  return "";
}
