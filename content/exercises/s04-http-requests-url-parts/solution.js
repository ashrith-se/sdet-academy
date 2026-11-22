export function describeUrl(text) {
  const u = new URL(text);
  return {
    protocol: u.protocol.slice(0, -1),
    host: u.hostname,
    port: u.port,
    path: u.pathname,
    query: Object.fromEntries(u.searchParams),
    hash: u.hash.slice(1),
  };
}

export function buildUrl(base, path, params = {}) {
  const u = new URL(path, base);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, String(v));
  return u.toString();
}
