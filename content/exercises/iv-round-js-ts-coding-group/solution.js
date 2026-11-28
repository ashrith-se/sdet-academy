// Example: three orders with the statuses paid, paid and shipped give { paid: 2, shipped: 1 }.
export function countByStatus(orders) {
    const counts = {};
    for (const order of orders) {
        counts[order.status] = (counts[order.status] ?? 0) + 1;
    }
    return counts;
}
