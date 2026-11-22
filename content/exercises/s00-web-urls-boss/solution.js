export function resolveLinks(base, hrefs) {
  const b = new URL(base);
  return hrefs.map((href) => {
    let u;
    try {
      u = new URL(href, b);
    } catch {
      return { href, url: null, sameOrigin: false, secure: false };
    }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return { href, url: null, sameOrigin: false, secure: false };
    return { href, url: u.href, sameOrigin: u.origin === b.origin, secure: u.protocol === 'https:' };
  });
}
