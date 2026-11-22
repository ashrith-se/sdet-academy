import path from 'node:path';

export function describePath(p) {
  const style = /^[A-Za-z]:/.test(p) || p.includes('\\') ? 'windows' : 'posix';
  const absolute = style === 'windows' ? path.win32.isAbsolute(p) : path.posix.isAbsolute(p);
  return { style, absolute };
}
