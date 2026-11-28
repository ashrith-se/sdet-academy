// Example: three orders with the statuses paid, paid and shipped give { paid: 2, shipped: 1 }.
export function countByStatus(orders) {
    const counts = {};
    for (const order of orders) {
        // 👉 YOUR TURN: add 1 to the count of order.status.
        // A status you see for the first time has no count yet, so it starts at 0.
        counts[order.status] = 0;
    }
    return counts;
}
