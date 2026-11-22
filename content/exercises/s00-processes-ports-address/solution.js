export function parseAddress(text) {
  const i = text.lastIndexOf(':');
  if (i === -1) throw new Error('Not a host:port address: ' + text);
  let host = text.slice(0, i);
  if (host.startsWith('[') && host.endsWith(']')) host = host.slice(1, -1);
  return { host, port: Number(text.slice(i + 1)) };
}
