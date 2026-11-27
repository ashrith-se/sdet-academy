// api-helper.js - make an API context, use it, and always close it.
// 👉 YOUR TURN: there are three TODO places in this file.

export async function createApi(playwright, baseURL, requestId) {
  return playwright.request.newContext({
    baseURL: 'TODO', // the address all paths start from
    extraHTTPHeaders: { 'X-Request-Id': 'TODO' }, // sent with every request
  });
}

export async function withApi(playwright, baseURL, work) {
  const api = await createApi(playwright, baseURL, 'boss-1');
  try {
    return await work(api);
  } finally {
    // TODO: close the context here
  }
}
