import path from 'node:path';

// TODO: work out the style, then ask node:path whether the path is absolute for that style.
export function describePath(p) {
  return { style: 'posix', absolute: false };
}
