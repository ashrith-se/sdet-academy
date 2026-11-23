// Quick win: a SELECT with WHERE.
// The table is: users (id, name, email, role)

export const adminNamesSql = "SELECT name FROM users WHERE role = 'admin' ORDER BY name";

// Already finished, as an example: how many orders are placed?
export const placedOrdersSql = "SELECT COUNT(*) AS n FROM orders WHERE status = 'Placed'";
