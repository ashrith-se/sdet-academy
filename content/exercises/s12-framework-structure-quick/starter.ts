// Quick win: an API service class. It hides web addresses from your tests.
export interface Product {
  id: number;
  name: string;
  price: number;
}

export class ShopApi {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  async products(query: string): Promise<Product[]> {
    // 👉 YOUR TURN: add the search word to the address, like ?q=mug
    const url = `${this.baseUrl}/api/products`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`products failed: ${res.status}`);
    }
    const data = (await res.json()) as { items: Product[] };
    return data.items;
  }
}
