export function parseResponse(raw) {
  const text = raw.replace(/\r\n/g, '\n');
  const split = text.indexOf('\n\n');
  const head = split === -1 ? text : text.slice(0, split);
  const body = split === -1 ? '' : text.slice(split + 2);
  const [statusLine, ...headerLines] = head.split('\n');
  const m = /^(HTTP\/\d(?:\.\d)?) (\d{3})(?: (.*))?$/.exec(statusLine);
  if (!m) throw new Error('Bad status line: ' + statusLine);
  const headers = {};
  for (const line of headerLines) {
    const i = line.indexOf(':');
    if (i <= 0) continue;
    const name = line.slice(0, i).trim().toLowerCase();
    const value = line.slice(i + 1).trim();
    headers[name] = Object.hasOwn(headers, name) ? headers[name] + ', ' + value : value;
  }
  return { version: m[1], status: Number(m[2]), statusText: m[3] ?? '', headers, body };
}
