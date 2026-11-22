// Symptom: calling totalPrice([{ price: 5, qty: 2 }]) crashes.
export function totalPrice(items) {
  let total = 0;
  for (let i = 0; i <= items.length; i++) {
    total += items[i].price * items[i].qty;
  }
  return total;
}
