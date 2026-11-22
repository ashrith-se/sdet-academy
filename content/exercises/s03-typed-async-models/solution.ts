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

export function isProduct(x: unknown): x is Product {
  return (
    typeof x === "object" &&
    x !== null &&
    "id" in x && typeof x.id === "number" &&
    "name" in x && typeof x.name === "string" &&
    "category" in x && typeof x.category === "string" &&
    "price" in x && typeof x.price === "number" &&
    "stock" in x && typeof x.stock === "number"
  );
}

export function isProductPage(x: unknown): x is ProductPage {
  return (
    typeof x === "object" &&
    x !== null &&
    "items" in x && Array.isArray(x.items) && x.items.every(isProduct) &&
    "total" in x && typeof x.total === "number" &&
    "page" in x && typeof x.page === "number" &&
    "pageSize" in x && typeof x.pageSize === "number"
  );
}

export async function fetchProductPage(baseUrl: string, q: string): Promise<ProductPage> {
  const res = await fetch(`${baseUrl}/api/products?q=${encodeURIComponent(q)}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data: unknown = await res.json();
  if (!isProductPage(data)) throw new Error("unexpected response shape");
  return data;
}
