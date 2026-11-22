// TODO: describe the shape of a Product (id, name, price)
export interface Product {
}

export const mug: Product = { id: 1, name: "Mug", price: 9.5 };

export function label(p: Product): string {
  return `#${p.id} ${p.name} ($${p.price.toFixed(2)})`;
}
