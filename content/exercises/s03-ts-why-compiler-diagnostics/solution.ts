export type Item = { name: string; price: number };

export function itemLabel(item: Item): string {
  return `${item.name}: $${item.price}`;
}

export function cartTotal(items: Item[]): number {
  let total = 0;
  for (const item of items) total += item.price;
  return Number(total.toFixed(2));
}

export const sample: Item = { name: "Mug", price: 9.5 };
