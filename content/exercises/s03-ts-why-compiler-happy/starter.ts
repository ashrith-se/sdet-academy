// Mission: make the compiler happy (zero type errors) and keep total equal to 15.
export function totalPrice(price: number, quantity: number): number {
  return price * quantity;
}

// TODO: the compiler complains about the next line. Fix the argument, not the function.
export const total: number = totalPrice("5", 3);
