export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Order {
  id: number;
  customer: User;
  total: number;
  status: 'new' | 'paid' | 'shipped';
}

const defaultCustomer: User = { id: 7, name: 'Mina Test', email: 'mina@example.test' };

// A test should be able to change only the customer name, without writing a whole customer.
// 👉 YOUR TURN: (1) change this type so `customer` may be a Partial<User>.
//               (2) in makeOrder, make sure the merged customer is not replaced by the partial one.
export type OrderOverrides = Partial<Order>;

export function makeOrder(overrides: OrderOverrides = {}): Order {
  return {
    id: 1,
    customer: { ...defaultCustomer, ...overrides.customer },
    total: 25,
    status: 'new',
    ...overrides,
  };
}

// Already written for you: this is how a test would use the factory.
export const renamed: Order = makeOrder({ customer: { name: 'Zed Test' } });
