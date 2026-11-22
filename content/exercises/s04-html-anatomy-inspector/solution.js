export function inspect(html) {
  const s = html.trim();
  const open = s.match(/^<([a-zA-Z][\w-]*)((?:\s+[^>]*?)?)\s*>/);
  if (!open) return null;
  const tag = open[1];
  const attrs = {};
  const re = /([\w-]+)(?:="([^"]*)")?/g;
  let m;
  while ((m = re.exec(open[2]))) attrs[m[1]] = m[2] ?? '';
  const rest = s.slice(open[0].length);
  const close = `</${tag}>`;
  const text = rest.endsWith(close) ? rest.slice(0, rest.length - close.length) : '';
  return { tag, attrs, text };
}
