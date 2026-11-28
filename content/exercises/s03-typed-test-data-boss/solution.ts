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

export type OrderOverrides = Partial<Omit<Order, 'customer'>> & { customer?: Partial<User> };

export function makeOrder(overrides: OrderOverrides = {}): Order {
  return {
    id: 1,
    total: 25,
    status: 'new',
    ...overrides,
    customer: { ...defaultCustomer, ...overrides.customer },
  };
}

export const renamed: Order = makeOrder({ customer: { name: 'Zed Test' } });
