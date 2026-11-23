import { request } from 'playwright';

// Uses Playwright as an HTTP client. No browser is started.
export async function countProducts(baseUrl: string): Promise<number> {
  const api = await request.newContext({ baseURL: baseUrl });
  try {
    const response = await api.get('/api/products');
    const body = (await response.json()) as { items: unknown[]; total: number };
    // 👉 YOUR TURN: items is only the first page (10). Return the number of ALL products instead.
    return body.items.length;
  } finally {
    await api.dispose();
  }
}
