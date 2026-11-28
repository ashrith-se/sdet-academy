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

    // 👉 YOUR TURN 1: throw an Error when the saved text is empty.

    return { folder, saved };
  } finally {
    // 👉 YOUR TURN 2: remove the folder here, so it is removed even when an Error is thrown.
    // Use rm(folder, { recursive: true, force: true }).
  }
}
