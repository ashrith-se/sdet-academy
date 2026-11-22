// Mission: take URLs apart and build them again, using the built-in URL class.
export function describeUrl(text) {
  const u = new URL(text);
  return {
    protocol: '', // TODO: u.protocol includes a colon; remove it
    host: '', // TODO: u.hostname
    port: '', // TODO: u.port
    path: '', // TODO: u.pathname
    query: {}, // TODO: Object.fromEntries(u.searchParams)
    hash: '', // TODO: u.hash includes the #; remove it
  };
}

export function buildUrl(base, path, params = {}) {
  // TODO: create new URL(path, base), set each parameter with u.searchParams.set, return u.toString()
  return '';
}
