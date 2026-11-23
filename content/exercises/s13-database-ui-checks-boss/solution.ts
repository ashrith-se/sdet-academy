// Mini boss: read the newest order of a user from the database.
import type { DatabaseSync } from 'node:sqlite';

export interface StoredOrder {
  orderId: string;
  total: number;
  status: string;
}

export function findLatestOrder(db: DatabaseSync, email: string): StoredOrder | undefined {
  const sql = `
    SELECT orders.order_id AS orderId, orders.total AS total, orders.status AS status
    FROM orders
    JOIN users ON orders.user_id = users.id
    WHERE users.email = ?
    ORDER BY orders.seq DESC
    LIMIT 1
  `;
  const row = db.prepare(sql).get(email);
  return row ? { orderId: String(row.orderId), total: Number(row.total), status: String(row.status) } : undefined;
}
