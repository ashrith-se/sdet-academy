// Mini boss: wire a test context.
export interface Logger {
  info(message: string): void;
}

export function createLogger(prefix: string, write: (line: string) => void): Logger {
  return {
    info(message: string) {
      write(`[${prefix}] ${message}`);
    },
  };
}

export class ShopApi {
  readonly baseUrl: string;
  private logger: Logger;
  private token: string | undefined;

  constructor(baseUrl: string, logger: Logger) {
    this.baseUrl = baseUrl;
    this.logger = logger;
  }

  async login(email: string, password: string): Promise<void> {
    this.logger.info(`login as ${email}`);
    const res = await fetch(`${this.baseUrl}/api/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      throw new Error(`login failed: ${res.status}`);
    }
    const data = (await res.json()) as { token: string };
    this.token = data.token;
  }

  async addToCart(productId: number, qty: number): Promise<{ count: number; total: number }> {
    if (!this.token) {
      throw new Error('login first');
    }
    this.logger.info(`add product ${productId} x ${qty}`);
    const res = await fetch(`${this.baseUrl}/api/cart`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${this.token}` },
      body: JSON.stringify({ productId, qty }),
    });
    return (await res.json()) as { count: number; total: number };
  }
}

export interface TestContext {
  api: ShopApi;
  logger: Logger;
}

export function createContext(env: { BASE_URL?: string }, write: (line: string) => void): TestContext {
  // 👉 YOUR TURN: replace each TODO with the real value.
  const baseUrl = 'TODO';
  const logger = createLogger('TODO', write);
  const api = new ShopApi('TODO', logger);
  return { api, logger };
}
