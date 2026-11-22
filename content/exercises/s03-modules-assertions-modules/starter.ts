import { basename, extname } from "node:path";

// TODO: this type and the two things below must be exported
interface FileInfo {
  name: string;
  ext: string;
}

function fileInfo(p: string): FileInfo {
  const dotExt = extname(p);
  return { name: basename(p, dotExt), ext: dotExt.slice(1) };
}

// TODO: export a Format object with upper() and kebab() functions
const Format = {
  upper(text: string): string {
    return text;
  },
  kebab(text: string): string {
    return text;
  },
};
