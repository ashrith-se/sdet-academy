export interface Order {
  id: number;
  total: number;
}

export function parseOrder(json: string): Order {
  return JSON.parse(json) as Order;
}

export function firstPositiveTotal(orders: Order[]): number {
  return orders.find((o) => o.total > 0)!.total;
}

export function asNumber(v: string): number {
  return v as unknown as number;
}
