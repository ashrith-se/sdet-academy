export function normalizeUser(raw) {
  const r = raw ?? {};
  const name = [r.profile?.firstName, r.profile?.lastName]
    .map((part) => (typeof part === 'string' ? part.trim() : ''))
    .filter(Boolean)
    .join(' ');
  const roles = [...(r.roles ?? [])];
  return {
    id: r.id ?? null,
    name: name || 'Anonymous',
    email: r.contact?.email?.toLowerCase() ?? null,
    roles,
    isAdmin: roles.includes('admin'),
  };
}
