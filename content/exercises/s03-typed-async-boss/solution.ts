export interface Product {
  id: number;
  name: string;
  price: number;
}

export interface CartItem {
  productId: number;
  name: string;
  price: number;
  qty: number;
}

export interface Cart {
  items: CartItem[];
  count: number;
  total: number;
}

function isProduct(x: unknown): x is Product {
  return (
    typeof x === "object" && x !== null &&
    "id" in x && typeof x.id === "number" &&
    "name" in x && typeof x.name === "string" &&
    "price" in x && typeof x.price === "number"
  );
}

function isCartItem(x: unknown): x is CartItem {
  return (
    typeof x === "object" && x !== null &&
    "productId" in x && typeof x.productId === "number" &&
    "name" in x && typeof x.name === "string" &&
    "price" in x && typeof x.price === "number" &&
    "qty" in x && typeof x.qty === "number"
  );
}

function isCart(x: unknown): x is Cart {
  return (
    typeof x === "object" && x !== null &&
    "items" in x && Array.isArray(x.items) && x.items.every(isCartItem) &&
    "count" in x && typeof x.count === "number" &&
    "total" in x && typeof x.total === "number"
  );
}

export class ApiClient {
  private readonly baseUrl: string;
  private token: string | undefined;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
    this.token = undefined;
  }

  private authHeaders(): Record<string, string> {
    if (this.token === undefined) throw new Error("not logged in");
    return { Authorization: `Bearer ${this.token}`, "Content-Type": "application/json" };
  }

  private async read(res: Response): Promise<unknown> {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data: unknown = await res.json();
    return data;
  }

  async login(email: string, password: string): Promise<void> {
    const res = await fetch(`${this.baseUrl}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error(`login failed: ${res.status}`);
    const data: unknown = await res.json();
    if (typeof data !== "object" || data === null || !("token" in data) || typeof data.token !== "string") {
      throw new Error("unexpected response shape");
    }
    this.token = data.token;
  }

  async listProducts(query?: string): Promise<Product[]> {
    const q = query === undefined ? "" : query;
    const res = await fetch(`${this.baseUrl}/api/products?q=${encodeURIComponent(q)}`);
    const data = await this.read(res);
    if (typeof data !== "object" || data === null || !("items" in data) || !Array.isArray(data.items) || !data.items.every(isProduct)) {
      throw new Error("unexpected response shape");
    }
    return data.items;
  }

  async addToCart(productId: number, qty: number): Promise<Cart> {
    const headers = this.authHeaders();
    const res = await fetch(`${this.baseUrl}/api/cart`, { method: "POST", headers, body: JSON.stringify({ productId, qty }) });
    const data = await this.read(res);
    if (!isCart(data)) throw new Error("unexpected response shape");
    return data;
  }

  async getCart(): Promise<Cart> {
    const headers = this.authHeaders();
    const res = await fetch(`${this.baseUrl}/api/cart`, { headers });
    const data = await this.read(res);
    if (!isCart(data)) throw new Error("unexpected response shape");
    return data;
  }
}
