import { test, expect } from '@playwright/test';

// Phase 5-7 pages in a real browser, against the real server and a throwaway database (see playwright.config.ts).
const sidebar = (page: import('@playwright/test').Page) => page.getByRole('navigation', { name: 'Sections' });

test('Skill Mastery: every tracker view opens, each skill explains its state, nothing is faked', async ({ page }) => {
  await page.goto('/');
  await sidebar(page).getByRole('link', { name: 'Skill Mastery' }).click();
  await expect(page.getByRole('heading', { name: 'Skill Mastery', level: 1 })).toBeVisible();
  for (const name of ['Readiness', 'JS vs TS', 'UI matrix', 'API and network', 'Framework, debug, projects', 'Interview', 'Revision queue']) {
    await page.getByRole('tab', { name, exact: true }).click();
    await expect(page.getByRole('tab', { name, exact: true })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByText(/Something went wrong|Could not load/i)).toHaveCount(0);
  }
  // a fresh database has no evidence: the revision queue is empty and says so
  await expect(page.getByText('Nothing to revise')).toBeVisible();
  await page.getByRole('tab', { name: 'JS vs TS', exact: true }).click();
  await page.locator('summary', { hasText: 'Why this state?' }).first().click();
  await expect(page.getByText(/not a test of your real job skills/i).first()).toBeVisible();
});

test('Projects & Capstone lists every project with its lessons', async ({ page }) => {
  await page.goto('/');
  await sidebar(page).getByRole('link', { name: 'Projects & Capstone' }).click();
  for (const title of [/Project 3: E-commerce/, /Project 6: Banking/, /Project 7: CRM/, /Project 8: Insurance/, /Project 9: Enterprise Playwright framework/, /Project 10: SDET capstone/]) {
    await expect(page.getByRole('region', { name: title })).toBeVisible();
  }
});

test('Knowledge Library: search finds a real entry and opens it', async ({ page }) => {
  await page.goto('/');
  await sidebar(page).getByRole('link', { name: 'Knowledge Library' }).click();
  await expect(page.getByRole('heading', { name: 'Knowledge Library', level: 1 })).toBeVisible();
  await page.getByLabel('Search the library').fill('strict mode');
  const hit = page.getByRole('link', { name: /strict mode/i }).first();
  await expect(hit).toBeVisible();
  await hit.click();
  await expect(page.getByRole('link', { name: 'Back to the library' })).toBeVisible();
  await expect(page.getByText(/strict mode violation/i).first()).toBeVisible();
});

test('Interview Centre: tabs, honest readiness, rounds and mocks come from real content', async ({ page }) => {
  await page.goto('/');
  await sidebar(page).getByRole('link', { name: 'Interview Centre' }).click();
  await expect(page.getByRole('tablist', { name: 'Interview Centre' })).toBeVisible();
  // a question is shown with the competency it assesses
  await expect(page.getByRole('region', { name: 'Question' })).toBeVisible();
  await expect(page.getByTestId('competency')).toContainText('What this checks:');

  await page.getByRole('tab', { name: 'Mock interviews' }).click();
  await expect(page.getByRole('button', { name: 'Open' })).toHaveCount(4);

  await page.getByRole('tab', { name: 'Coding and debug rounds' }).click();
  await expect(page.locator('a[href="/lesson/iv-round-js-ts-coding"]').first()).toBeVisible();
  await expect(page.locator('a[href="/lesson/iv-round-design-verbal"]').first()).toBeVisible();

  await page.getByRole('tab', { name: 'Readiness' }).click();
  await expect(page.getByText(/not a guarantee/i).first()).toBeVisible();
  // a fresh learner has no evidence: gates must be shown as not met, with what is missing
  await expect(page.getByText(/not-met|Not met/i).first()).toBeVisible();
});

test('Interview API: the model answer is never sent before an attempt, and an empty attempt is refused', async ({ request }) => {
  const list = await (await request.get('/api/interview/questions?area=js-async&band=junior')).json();
  expect(list.questions.length).toBeGreaterThan(0);
  const dump = JSON.stringify(list);
  for (const secret of ['modelAnswer', 'keyPoints', 'explanation', 'optionNotes', '"answer"']) expect(dump, `public payload must not contain ${secret}`).not.toContain(secret);
  const open = list.questions.find((q: { kind: string }) => q.kind === 'open');
  expect(open, 'the junior js-async area has an open question').toBeTruthy();
  const empty = await request.post(`/api/interview/questions/${open.id}/reveal`, { data: { attempt: '   ' } });
  expect(empty.status()).toBe(400);
  const early = await request.post(`/api/interview/questions/${open.id}/rate`, { data: { rating: 'good' } });
  expect(early.status()).toBe(400);
  const ok = await request.post(`/api/interview/questions/${open.id}/reveal`, { data: { attempt: 'my own answer' } });
  expect(ok.status()).toBe(200);
  expect(await ok.json()).toHaveProperty('modelAnswer');
});

test('Security: the API refuses a rebound host name and requests from another website', async ({ request }) => {
  const rebound = await request.get('/api/health', { headers: { Host: 'evil.example:4411' } });
  expect(rebound.status()).toBe(403);
  const foreign = await request.post('/api/progress/reset', { headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json' }, data: { confirm: true } });
  expect(foreign.status()).toBe(403);
  const bad = await request.post('/api/run', { headers: { 'Content-Type': 'application/json' }, data: '{bad' });
  expect(bad.status()).toBe(400);
  expect(await bad.text()).not.toMatch(/node_modules|\.js:\d+/);
});
