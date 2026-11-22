export interface Product {
  id: number;
  name: string;
  price: number;
}

export const mug: Product = { id: 1, name: "Mug", price: 9.5 };

export function label(p: Product): string {
  return `#${p.id} ${p.name} ($${p.price.toFixed(2)})`;
}
