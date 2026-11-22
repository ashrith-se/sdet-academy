export async function probeApp(baseUrl) {
  const health = await fetch(new URL('/health', baseUrl));
  const healthBody = await health.json();
  const login = await fetch(new URL('/login.html', baseUrl));
  const html = await login.text();
  const missing = await fetch(new URL('/nope.html', baseUrl));
  return {
    health: { status: health.status, body: healthBody },
    login: { status: login.status, mediaType: (login.headers.get('content-type') ?? '').split(';')[0].trim(), hasForm: html.includes('<form') },
    missing: { status: missing.status },
  };
}
