const PART = /^[a-z0-9-][a-z0-9._~-]*$/;

export function isValidPackageName(name) {
  if (typeof name !== 'string' || name.length < 1 || name.length > 214) return false;
  if (name === 'node_modules') return false;
  if (name.startsWith('@')) {
    const pieces = name.slice(1).split('/');
    return pieces.length === 2 && PART.test(pieces[0]) && PART.test(pieces[1]);
  }
  return PART.test(name);
}
