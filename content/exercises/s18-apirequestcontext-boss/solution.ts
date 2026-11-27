// api-helper.js - make an API context, use it, and always close it.
// 👉 YOUR TURN: there are three TODO places in this file.
import type { APIRequestContext, PlaywrightWorkerArgs } from '@playwright/test';
type PlaywrightLib = PlaywrightWorkerArgs['playwright'];

export async function createApi(playwright : PlaywrightLib, baseURL : string, requestId : string) : Promise<APIRequestContext> {
  return playwright.request.newContext({
    baseURL: baseURL, // the address all paths start from
    extraHTTPHeaders: { 'X-Request-Id': requestId }, // sent with every request
  });
}

export async function withApi<T>(playwright : PlaywrightLib, baseURL : string, work : (api: APIRequestContext) => Promise<T>) : Promise<T> {
  const api = await createApi(playwright, baseURL, 'boss-1');
  try {
    return await work(api);
  } finally {
    await api.dispose();
  }
}
