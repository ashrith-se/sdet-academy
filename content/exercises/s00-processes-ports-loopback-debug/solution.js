export function isLoopback(host) {
  if (host === 'localhost' || host === '::1') return true;
  const m = /^127((?:\.\d{1,3}){3})$/.exec(host);
  if (!m) return false;
  return m[1].slice(1).split('.').every((n) => Number(n) <= 255);
}
