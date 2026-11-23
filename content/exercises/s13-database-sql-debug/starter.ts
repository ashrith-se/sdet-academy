// Debug mission: how much did each customer spend?
// Tables: users (id, name, email, role) and orders (id, user_id, total, status)
export const customerTotalsSql = `
  SELECT users.name AS name, SUM(orders.total) AS spent
  FROM users
  -- 👉 YOUR TURN: this line links the wrong columns.
  JOIN orders ON orders.id = users.id
  GROUP BY users.name
  ORDER BY users.name
`;
