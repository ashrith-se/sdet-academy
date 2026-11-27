import { test, expect } from '@playwright/test';
import { createApi, withApi } from './api-helper.ts';

test('createApi uses the base URL and sends the X-Request-Id header', async ({ playwright, baseURL }) => {
  const api = await createApi(playwright, baseURL ?? '', 'lesson-18-id');
  try {
    const res = await api.get('/api/v1/public/status');
    expect(res.status(), 'A relative path needs the right baseURL. Did you pass baseURL to newContext?').toBe(200);
    expect(res.headers()['x-request-id'], 'The server repeats the X-Request-Id it receives. Did you send the requestId value?').toBe('lesson-18-id');
  } finally {
    await api.dispose();
  }
});

test('withApi closes the context when the work is done', async ({ playwright, baseURL }) => {
  let used;
  const status = await withApi(playwright, baseURL ?? '', async (api) => {
    used = api;
    return (await api.get('/api/v1/public/status')).status();
  });
  expect(status, 'The work inside withApi should run and give back its result.').toBe(200);
  await expect(used.get('/api/v1/public/status'), 'The context should be closed. Add await api.dispose() in the finally block.').rejects.toThrow();
});

test('withApi closes the context even when the work throws', async ({ playwright, baseURL }) => {
  let used;
  await expect(withApi(playwright, baseURL ?? '', async (api) => {
    used = api;
    throw new Error('the work failed');
  })).rejects.toThrow('the work failed');
  await expect(used.get('/api/v1/public/status'), 'The dispose call must be in finally, so it also runs after an error.').rejects.toThrow();
});
