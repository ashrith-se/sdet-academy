// Round task 1: count the orders for each status. The data is made up.
export type Order = { id: string; status: string };

// Example: three orders with the statuses paid, paid and shipped give { paid: 2, shipped: 1 }.
export function countByStatus(orders: Order[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const order of orders) {
    // 👉 YOUR TURN: add 1 to the count of order.status.
    // A status you see for the first time has no count yet, so it starts at 0.
    counts[order.status] = 0;
  }
  return counts;
}
