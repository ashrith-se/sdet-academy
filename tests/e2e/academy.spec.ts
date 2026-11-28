import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const ex = (id: string, file: string) => fs.readFileSync(path.resolve('content/exercises', id, file), 'utf8');

async function typeIntoEditor(page: Page, code: string) {
  const cm = page.locator('.cm-content').first();
  await cm.click();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Delete');
  await page.keyboard.insertText(code); // insertText avoids CodeMirror auto-indent / bracket closing
}

test('learner journey: open lesson, run real code, see real results, progress survives reload', async ({ page }) => {
  // Starts empty
  await page.goto('/');
  await expect(page.getByText('Local only', { exact: false }).first()).toBeVisible();

  // Open the lesson from the Playwright Academy section
  const nav = page.getByRole('navigation', { name: 'Sections' });
  await nav.getByRole('link', { name: 'Playwright Academy' }).click();
  await page.getByRole('link', { name: /Locators: automate a login page/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Locators: automate a login page', level: 1 })).toBeVisible();

  // Guided exercise: the unfinished starter must run for real but NOT be "validated"
  await expect(page.getByRole('button', { name: 'Run' })).toBeEnabled({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Run' }).click();
  await expect(page.getByText(/not yet .*validated/i)).toBeVisible({ timeout: 120_000 });

  // Now submit the real solution -> validated
  await typeIntoEditor(page, ex('locators-login-guided', 'solution.js'));
  await page.getByRole('button', { name: 'Run' }).click();
  await expect(page.getByText(/Validated: passed, caught every broken version/)).toBeVisible({ timeout: 120_000 });

  // Debug exercise: broken starter really fails; fixed version validates
  await page.getByRole('tab', { name: /Debug/i }).click();
  await page.getByRole('button', { name: 'Run' }).click();
  await expect(page.getByText('failed').first()).toBeVisible({ timeout: 120_000 });
  await typeIntoEditor(page, ex('locators-login-debug', 'solution.js'));
  await page.getByRole('button', { name: 'Run' }).click();
  await expect(page.getByText(/Validated: passed, caught every broken version/)).toBeVisible({ timeout: 120_000 });

  // Challenge: a weak answer (success path only) must NOT validate
  await page.getByRole('tab', { name: /Challenge/i }).click();
  await typeIntoEditor(page, ex('locators-login-guided', 'solution.js'));
  await page.getByRole('button', { name: 'Run' }).click();
  await expect(page.getByText(/not yet .*validated/i)).toBeVisible({ timeout: 180_000 });
  // The real answer validates
  await typeIntoEditor(page, ex('locators-login-challenge', 'solution.js'));
  await page.getByRole('button', { name: 'Run' }).click();
  await expect(page.getByText(/Validated: passed, caught every broken version/)).toBeVisible({ timeout: 180_000 });

  // Persistence: reload; evidence must still be there (API + sqlite), via mastery page
  await page.reload();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Skill Mastery' }).click();
  // Phase 5 tracker: the "JS vs TS" tab shows both languages side by side
  await page.getByRole('tab', { name: 'JS vs TS' }).click();
  // Debug + hint-free challenge both validated => 'advanced' for JavaScript locators (not merged with TS)
  const row = page.getByRole('row', { name: /^Locators Playwright/ });
  await expect(row).toContainText(/advanced/i, { timeout: 30_000 });
  // ...while the TypeScript column of the same skill has no evidence: JS and TS never merge
  await expect(row.getByLabel('Revision flag for locators (ts): off')).toBeVisible();
  await expect(row).toContainText(/not-started/i);
  // the evidence behind the state is explained
  await row.getByText('Why this state?').first().click();
  await expect(row.getByText(/not a test of your real job skills/i).first()).toBeVisible();
});

test('API: invalid exercise id is rejected and server never executes it', async ({ request }) => {
  const r = await request.post('/api/run', { data: { exerciseId: '../../etc/passwd', language: 'js', code: 'x' } });
  expect(r.status()).toBe(400);
});

test('API: reset requires confirmation', async ({ request }) => {
  const r = await request.post('/api/progress/reset', { data: {} });
  expect(r.status()).toBe(400);
});
