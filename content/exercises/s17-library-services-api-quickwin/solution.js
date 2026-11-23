import { request } from 'playwright';
// Uses Playwright as an HTTP client. No browser is started.
export async function countProducts(baseUrl) {
  const api = await request.newContext({ baseURL: baseUrl });
  try {
    const response = await api.get('/api/products');
    const body = (await response.json());
    return body.total;
  }
  finally {
    await api.dispose();
  }
}
