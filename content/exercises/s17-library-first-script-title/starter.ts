import { chromium } from 'playwright';

// A standalone script: no test runner, no expect.
// It starts a browser, opens a page, reads the title, and always closes the browser.
export async function readTitle(baseUrl: string): Promise<string> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    // 👉 YOUR TURN: open the report page, which is at the path /report.html
    await page.goto(baseUrl + '/');
    return await page.title();
  } finally {
    await browser.close();
  }
}
