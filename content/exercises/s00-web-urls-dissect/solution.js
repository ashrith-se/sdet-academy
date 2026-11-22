export function dissectUrl(text) {
  const u = new URL(text);
  const scheme = u.protocol.slice(0, -1);
  const defaultPort = scheme === 'https' ? 443 : 80;
  return {
    scheme,
    host: u.hostname,
    port: u.port ? Number(u.port) : defaultPort,
    path: u.pathname,
    query: Object.fromEntries(u.searchParams),
    fragment: u.hash.slice(1),
  };
}
