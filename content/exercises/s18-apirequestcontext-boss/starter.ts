// api-helper.js - make an API context, use it, and always close it.
// 👉 YOUR TURN: there are three TODO places in this file.
import type { APIRequestContext, PlaywrightWorkerArgs } from '@playwright/test';
type PlaywrightLib = PlaywrightWorkerArgs['playwright'];

export async function createApi(playwright : PlaywrightLib, baseURL : string, requestId : string) : Promise<APIRequestContext> {
  return playwright.request.newContext({
    baseURL: 'TODO', // the address all paths start from
    extraHTTPHeaders: { 'X-Request-Id': 'TODO' }, // sent with every request
  });
}

export async function withApi<T>(playwright : PlaywrightLib, baseURL : string, work : (api: APIRequestContext) => Promise<T>) : Promise<T> {
  const api = await createApi(playwright, baseURL, 'boss-1');
  try {
    return await work(api);
  } finally {
    // TODO: close the context here
  }
}
