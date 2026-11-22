export interface Order {
  id: number;
  total: number;
}

export function parseOrder(json: string): Order {
  const data: unknown = JSON.parse(json);
  if (
    typeof data !== "object" ||
    data === null ||
    !("id" in data) ||
    typeof data.id !== "number" ||
    !("total" in data) ||
    typeof data.total !== "number"
  ) {
    throw new Error("invalid order");
  }
  return { id: data.id, total: data.total };
}

export function firstPositiveTotal(orders: Order[]): number {
  const hit = orders.find((o) => o.total > 0);
  if (hit === undefined) throw new Error("no order with a positive total");
  return hit.total;
}

export function asNumber(v: string): number {
  const n = Number(v);
  if (v.trim() === "" || Number.isNaN(n)) throw new Error(`not a number: ${v}`);
  return n;
}
