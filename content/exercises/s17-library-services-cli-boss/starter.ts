import { chromium } from 'playwright';

export type PageCheck = { path: string; ok: boolean; title: string };

// A reusable "service": open one path and say whether the page works.
export async function checkPage(baseUrl: string, path: string): Promise<PageCheck> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const response = await page.goto(baseUrl + path);
    return { path, ok: response !== null && response.ok(), title: await page.title() };
  } finally {
    await browser.close();
  }
}

// A tiny command-line tool. paths = the pages to check.
// It returns the exit code: 0 = every page is fine, 1 = at least one page failed.
export async function main(baseUrl: string, paths: string[]): Promise<number> {
  const results: PageCheck[] = [];
  for (const path of paths) results.push(await checkPage(baseUrl, path));
  for (const r of results) console.log(`${r.ok ? 'OK  ' : 'FAIL'} ${r.path} (${r.title})`);
  // 👉 YOUR TURN: return 0 when every page is ok, otherwise 1.
  return 0;
}
