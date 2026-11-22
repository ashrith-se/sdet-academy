export function parseResponse(raw) {
  const text = raw.replace(/\r\n/g, '\n');
  const split = text.indexOf('\n\n');
  const head = split === -1 ? text : text.slice(0, split);
  const body = split === -1 ? '' : text.slice(split + 2);
  const [statusLine, ...headerLines] = head.split('\n');
  const [version, status, ...reason] = statusLine.split(' ');
  const headers = {};
  for (const line of headerLines) {
    if (!line.trim()) continue;
    const i = line.indexOf(':');
    headers[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
  }
  const json = (headers['content-type'] ?? '').includes('json') && body ? JSON.parse(body) : null;
  return { version, status: Number(status), reason: reason.join(' '), headers, body, json };
}
