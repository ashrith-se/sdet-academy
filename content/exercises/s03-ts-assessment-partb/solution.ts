export type Status = "new" | "paid" | "shipped";

export interface OrderLine {
  sku: string;
  qty: number;
}

export interface Order {
  id: string;
  status: Status;
  lines: OrderLine[];
}

function isStatus(x: unknown): x is Status {
  return x === "new" || x === "paid" || x === "shipped";
}

function isLine(x: unknown): x is OrderLine {
  return (
    typeof x === "object" &&
    x !== null &&
    "sku" in x && typeof x.sku === "string" &&
    "qty" in x && typeof x.qty === "number" && Number.isInteger(x.qty) && x.qty > 0
  );
}

export function isOrder(x: unknown): x is Order {
  return (
    typeof x === "object" &&
    x !== null &&
    "id" in x && typeof x.id === "string" &&
    "status" in x && isStatus(x.status) &&
    "lines" in x && Array.isArray(x.lines) && x.lines.every(isLine)
  );
}

export type ParseResult = { ok: true; orders: Order[] } | { ok: false; error: string };

export function parseOrders(raw: unknown): ParseResult {
  if (!Array.isArray(raw)) return { ok: false, error: "expected an array" };
  const items: unknown[] = raw;
  const bad = items.findIndex((o) => !isOrder(o));
  if (bad !== -1) return { ok: false, error: `order ${bad} is invalid` };
  return { ok: true, orders: items.filter(isOrder) };
}

export function totalUnits(orders: Order[], status?: Status): number {
  let total = 0;
  for (const o of orders) {
    if (status !== undefined && o.status !== status) continue;
    for (const line of o.lines) total += line.qty;
  }
  return total;
}
