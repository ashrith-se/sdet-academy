export function parseCookies(header) {
  const cookies = {};
  for (const part of header.split(';')) {
    const pair = part.trim();
    const i = pair.indexOf('=');
    if (i <= 0) continue;
    cookies[pair.slice(0, i).trim()] = decodeURIComponent(pair.slice(i + 1));
  }
  return cookies;
}
