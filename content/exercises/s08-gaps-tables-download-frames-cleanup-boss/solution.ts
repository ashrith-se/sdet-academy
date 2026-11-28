// save-report.ts - save the CSV report in a new folder, read it back and return the text.
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import path from 'node:path';

export async function saveReport(baseUrl: string): Promise<{ folder: string; saved: string }> {
  // A new empty folder with a random ending, for example report-aB3xYz.
  const folder = await mkdtemp(path.join(process.cwd(), 'report-'));
  try {
    const res = await fetch(`${baseUrl}/api/lab/download/report.csv`);
    if (!res.ok) throw new Error(`The download failed with status ${res.status}.`);

    const file = path.join(folder, 'report.csv');
    await writeFile(file, await res.text());
    const saved = await readFile(file, 'utf8');

    if (saved === '') throw new Error('The saved report is empty.');

    return { folder, saved };
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}
