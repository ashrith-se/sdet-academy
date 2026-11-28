// Round task 1: count the orders for each status. The data is made up.
export type Order = { id: string; status: string };

// Example: three orders with the statuses paid, paid and shipped give { paid: 2, shipped: 1 }.
export function countByStatus(orders: Order[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const order of orders) {
    counts[order.status] = (counts[order.status] ?? 0) + 1;
  }
  return counts;
}
