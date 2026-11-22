export function totalPrice(price: number, quantity: number): number {
  return price * quantity;
}

export const total: number = totalPrice(5, 3);
