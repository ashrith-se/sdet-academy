import { readFile } from 'node:fs/promises';

export async function countLines(file) {
  const text = await readFile(file, 'utf8');
  if (text === '') return 0;
  const parts = text.split(/\r?\n/);
  if (parts.at(-1) === '') parts.pop();
  return parts.length;
}
