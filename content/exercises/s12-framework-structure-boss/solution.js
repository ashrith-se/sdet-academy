// Mini boss: wire a test context.
export function createLogger(prefix, write) {
  return {
    info(message) {
      write(`[${prefix}] ${message}`);
    },
  };
}
export class ShopApi {
  constructor(baseUrl, logger) {
    this.baseUrl = baseUrl;
    this.logger = logger;
  }
  async login(email, password) {
    this.logger.info(`login as ${email}`);
    const res = await fetch(`${this.baseUrl}/api/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      throw new Error(`login failed: ${res.status}`);
    }
    const data = (await res.json());
    this.token = data.token;
  }
  async addToCart(productId, qty) {
    if (!this.token) {
      throw new Error('login first');
    }
    this.logger.info(`add product ${productId} x ${qty}`);
    const res = await fetch(`${this.baseUrl}/api/cart`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${this.token}` },
      body: JSON.stringify({ productId, qty }),
    });
    return (await res.json());
  }
}
export function createContext(env, write) {
  const baseUrl = env.BASE_URL ?? 'http://127.0.0.1:4320';
  const logger = createLogger('shop-tests', write);
  const api = new ShopApi(baseUrl, logger);
  return { api, logger };
}
