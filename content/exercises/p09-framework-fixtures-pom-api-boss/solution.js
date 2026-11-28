// Project 9, part 2, final task. File: api/shop-api.ts in a real project.
// A service class: one place that knows the shop API. Tests call methods with clear names. They never write URLs.
// Every method returns { status, body } so that a test can check both success and failure answers.

export class ShopApi {
  baseUrl;
  token;

  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  // Finished helper. Sends one request and returns the status and the JSON body.
  async call(method, path, body) {
    const headers = { 'content-type': 'application/json' };
    if (this.token) headers.authorization = 'Bearer ' + this.token;
    const res = await fetch(this.baseUrl + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: res.status, body: await res.json() };
  }

  async reset() {
    await fetch(this.baseUrl + '/__reset', { method: 'POST' });
    this.token = undefined;
  }

  async login(email = 'user@example.test', password = 'Password123!') {
    const reply = await this.call('POST', '/api/login', { email, password });
    this.token = reply.body.token;
    return reply;
  }

  async addToCart(productId, qty) {
    return this.call('POST', '/api/cart', { productId, qty });
  }

  async checkout(address, checkoutId) {
    return this.call('POST', '/api/shop/checkout', { checkoutId, address });
  }

  async orders() {
    return this.call('GET', '/api/shop/orders');
  }

  async order(id) {
    return this.call('GET', '/api/shop/orders/' + encodeURIComponent(id));
  }
}
