// Quick win: an API service class. It hides web addresses from your tests.
export class ShopApi {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }
  async products(query) {
    const url = `${this.baseUrl}/api/products?q=${encodeURIComponent(query)}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`products failed: ${res.status}`);
    }
    const data = (await res.json());
    return data.items;
  }
}
