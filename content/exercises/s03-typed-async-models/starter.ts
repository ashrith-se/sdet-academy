export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
}

export interface ProductPage {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
}

// TODO: write real guards
export function isProduct(x: unknown): x is Product {
  return true;
}

export function isProductPage(x: unknown): x is ProductPage {
  return typeof x === "object";
}

export async function fetchProductPage(baseUrl: string, q: string): Promise<ProductPage> {
  const res = await fetch(`${baseUrl}/api/products?q=${encodeURIComponent(q)}`);
  const data = await res.json();
  return data;
}
