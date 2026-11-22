// Boss mission: load a page the way a browser does.
export async function traceLoad(baseUrl, pagePath) {
  // TODO: fetch the page, find stylesheet/script tags in order, fetch each one
  return { page: { status: 0, mediaType: '' }, resources: [] };
}
