import { chromium } from 'playwright';

// Opens the report page, loads the report, and returns every response with status 400 or more.
export async function collectBadResponses(baseUrl: string): Promise<string[]> {
  const bad: string[] = [];
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    page.on('response', (response) => {
      if (response.status() >= 400) bad.push(`${response.status()} ${response.url()}`);
    });
    await page.goto(baseUrl + '/report.html');
    await page.getByRole('button', { name: 'Load report' }).click();

    // Wait until the page has finished: the table, or the error message.
    await page
      .getByRole('table', { name: 'Sales table' })
      .or(page.getByRole('alert').filter({ hasText: 'Could not load' }))
      .waitFor({ timeout: 8000 });
    return bad;
  } finally {
    await browser.close();
  }
}
