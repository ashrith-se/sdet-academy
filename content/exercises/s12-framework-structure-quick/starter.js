// Quick win: an API service class. It hides web addresses from your tests.
export class ShopApi {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }
  async products(query) {
    // 👉 YOUR TURN: add the search word to the address, like ?q=mug
    const url = `${this.baseUrl}/api/products`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`products failed: ${res.status}`);
    }
    const data = (await res.json());
    return data.items;
  }
}
