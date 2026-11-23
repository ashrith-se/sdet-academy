import { chromium } from 'playwright';

// Opens a page and returns the text of its main heading (the h1).
// It throws an error when the page answers with an error status.
export async function readHeading(baseUrl: string, path: string): Promise<string> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const response = await page.goto(baseUrl + path);
    if (!response || !response.ok()) {
      throw new Error(`The page ${path} answered with status ${response?.status()}`);
    }
    return await page.locator('h1').innerText();
  } finally {
    // 👉 YOUR TURN: close the browser here, so it closes even when an error happens.
  }
}
