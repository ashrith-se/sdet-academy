const mediaOf = (res) => (res.headers.get('content-type') ?? '').split(';')[0].trim();

export async function traceLoad(baseUrl, pagePath) {
  const pageUrl = new URL(pagePath, baseUrl);
  const res = await fetch(pageUrl);
  const html = await res.text();
  const page = { status: res.status, mediaType: mediaOf(res) };
  if (res.status !== 200 || page.mediaType !== 'text/html') return { page, resources: [] };
  const found = [];
  for (const m of html.matchAll(/<(link|script)\b[^>]*>/gi)) {
    const tag = m[0];
    if (m[1].toLowerCase() === 'link') {
      const rel = /\brel="([^"]*)"/i.exec(tag)?.[1];
      const href = /\bhref="([^"]*)"/i.exec(tag)?.[1];
      if (rel && rel.toLowerCase() === 'stylesheet' && href) found.push({ url: new URL(href, pageUrl), type: 'css' });
    } else {
      const src = /\bsrc="([^"]*)"/i.exec(tag)?.[1];
      if (src) found.push({ url: new URL(src, pageUrl), type: 'js' });
    }
  }
  const resources = [];
  for (const f of found) {
    const r = await fetch(f.url);
    await r.arrayBuffer();
    resources.push({ path: f.url.pathname + f.url.search, type: f.type, status: r.status, mediaType: mediaOf(r) });
  }
  return { page, resources };
}
