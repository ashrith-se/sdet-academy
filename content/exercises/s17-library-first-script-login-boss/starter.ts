import { chromium } from 'playwright';

// Logs in on the practice login page and returns the message the page shows.
export async function loginMessage(baseUrl: string, email: string, password: string): Promise<string> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(baseUrl + '/login.html');

    // 👉 YOUR TURN: fill Email, fill Password, then click the Login button.

    // Wait (up to 3 seconds) for the welcome message or the error message.
    const message = page.getByRole('status').or(page.getByRole('alert').filter({ hasText: /\S/ }));
    await message.waitFor({ timeout: 3000 });
    return await message.innerText();
  } finally {
    await browser.close();
  }
}
