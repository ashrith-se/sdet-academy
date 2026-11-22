export function authorize(headers, requiredRole, sessions) {
  if (requiredRole === null || requiredRole === undefined) return { status: 200, body: { public: true } };
  const h = Object.fromEntries(Object.entries(headers ?? {}).map(([k, v]) => [k.toLowerCase(), v]));
  const auth = h.authorization;
  if (auth === undefined) return { status: 401, body: { error: 'Missing token' } };
  const m = /^Bearer (\S+)$/.exec(String(auth));
  if (!m) return { status: 401, body: { error: 'Malformed Authorization header' } };
  const session = Object.hasOwn(sessions, m[1]) ? sessions[m[1]] : undefined;
  if (!session) return { status: 401, body: { error: 'Invalid token' } };
  if (session.role !== 'admin' && session.role !== requiredRole) return { status: 403, body: { error: 'Forbidden' } };
  return { status: 200, body: { email: session.email } };
}
