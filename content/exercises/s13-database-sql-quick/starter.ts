// Quick win: a SELECT with WHERE.
// The table is: users (id, name, email, role)

// 👉 YOUR TURN: replace TODO with the role you want.
export const adminNamesSql = "SELECT name FROM users WHERE role = 'TODO' ORDER BY name";

// Already finished, as an example: how many orders are placed?
export const placedOrdersSql = "SELECT COUNT(*) AS n FROM orders WHERE status = 'Placed'";
