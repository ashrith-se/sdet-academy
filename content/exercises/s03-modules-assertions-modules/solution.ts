import { basename, extname } from "node:path";

export interface FileInfo {
  name: string;
  ext: string;
}

export function fileInfo(p: string): FileInfo {
  const dotExt = extname(p);
  return { name: basename(p, dotExt), ext: dotExt.slice(1) };
}

export const Format = {
  upper(text: string): string {
    return text.toUpperCase();
  },
  kebab(text: string): string {
    return text.trim().toLowerCase().split(/\s+/).join("-");
  },
};
