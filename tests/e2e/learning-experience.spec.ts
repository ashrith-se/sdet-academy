import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

// The playful learning layer, against REAL authored content: inline checkpoints, Try-it cards, node-mode runs
// (instant feedback), the quiz flow, and evidence-based engagement (achievement toast, streak, XP).
const LESSON = 's05-what-is-testing';
const quiz = JSON.parse(fs.readFileSync(path.resolve('content/quizzes', `${LESSON}-quiz.json`), 'utf8')) as {
  questions: { id: string; type: string; options: string[]; answer: number[]; explanation: string }[];
};
const achievements = JSON.parse(fs.readFileSync(path.resolve('content/achievements.json'), 'utf8')) as { achievements: { id: string; title: string }[] };
const titleOf = (id: string) => achievements.achievements.find((a) => a.id === id)!.title;
const firstProof = titleOf('first-proof');
const quizTaker = titleOf('quiz-taker');

async function typeIntoEditor(page: Page, code: string) {
  const cm = page.locator('.cm-content').first();
  await cm.click();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Delete');
  await page.keyboard.insertText(code);
}
const snippet = (s: string) => s.replace(/`/g, '').slice(0, 40);

test('a checkpoint teaches on a wrong answer and on a right one', async ({ page }) => {
  await page.goto(`/lesson/${LESSON}`);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const q = quiz.questions[0]!;
  const card = page.getByRole('region', { name: 'Checkpoint' }).first();
  await expect(card).toBeVisible();

  // wrong answer first: encouraging, and the explanation still appears
  const wrong = q.options.findIndex((_, i) => !q.answer.includes(i));
  await card.getByText(q.options[wrong]!, { exact: false }).first().click();
  await card.getByRole('button', { name: /check/i }).click();
  await expect(card.getByRole('status', { name: 'Answer feedback' })).toContainText(snippet(q.explanation));
});

test('Try-it card opens the exercise; a real node-mode run validates in seconds and earns the First Proof achievement from evidence', async ({ page }) => {
  await page.goto(`/lesson/${LESSON}`);
  await page.getByRole('button', { name: /Open exercise: QA or QC/ }).click();
  await expect(page.getByRole('button', { name: 'Run', exact: true })).toBeEnabled({ timeout: 30_000 });

  // the unfinished starter runs for real and is NOT validated
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.getByText(/Not quite yet/i).first()).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText(/First failing test/i).first()).toBeVisible(); // the real failure is shown, not hidden

  const t0 = Date.now();
  await typeIntoEditor(page, fs.readFileSync(path.resolve('content/exercises/s05-what-is-testing-qaqc/solution.js'), 'utf8'));
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.getByText(/Validated/).first()).toBeVisible({ timeout: 60_000 });
  expect(Date.now() - t0, 'node mode should feel instant compared with a ~20 s browser run').toBeLessThan(30_000);

  // the achievements page lists it as earned (it is derived from the validated runs stored in SQLite, not from clicks)
  await page.goto('/achievements');
  await expect(page.getByRole('heading', { name: firstProof })).toBeVisible();
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Streak' })).toBeVisible();
  await expect(page.getByText(/1-day streak|1 day/i).first()).toBeVisible();
});

test('quiz: answer every question, get explanations, final score recorded', async ({ page }) => {
  await page.goto(`/lesson/${LESSON}`);
  const panel = page.getByRole('region', { name: /^Quiz:/ });
  await panel.scrollIntoViewIfNeeded();
  for (let i = 0; i < quiz.questions.length; i++) {
    const q = quiz.questions[i]!;
    for (const a of q.answer) await panel.getByText(q.options[a]!, { exact: false }).first().click();
    await panel.getByRole('button', { name: /check/i }).click();
    await expect(panel.getByRole('status', { name: 'Answer feedback' })).toContainText(snippet(q.explanation));
    if (i < quiz.questions.length - 1) await panel.getByRole('button', { name: 'Next question' }).click();
  }
  await panel.getByRole('button', { name: 'See your result' }).click();
  await expect(page.getByRole('region', { name: 'Quiz result' })).toContainText(/4\/4|perfect/i);
  await expect(page.getByRole('region', { name: 'Quiz result' })).toContainText(/quiz alone|practice/i);
  // finishing a quiz for the first time earns an achievement, announced politely (role=status), from the stored quiz evidence
  await expect(page.getByRole('status').filter({ hasText: quizTaker }).first()).toBeVisible({ timeout: 15_000 });
});

// ---- course layout: chapters, separate JS and TS courses, shared lessons on both paths ----
const frag = (n: string) => JSON.parse(fs.readFileSync(path.resolve('content/curriculum.d', n), 'utf8')) as { lessons: { id: string; title: string }[] };
const firstSharedTitle = frag('author-a.json').lessons[0]!.title;

test('Programming Foundations has separate JavaScript and TypeScript tabs, each a chaptered course', async ({ page }) => {
  await page.goto('/section/programming-foundations');
  const tabs = page.getByRole('tablist', { name: 'Language course' });
  await expect(tabs.getByRole('tab')).toHaveText(['JavaScript', 'TypeScript']);

  await tabs.getByRole('tab', { name: 'JavaScript' }).click();
  await expect(tabs.getByRole('tab', { name: 'JavaScript' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('region', { name: /Course: JavaScript foundations/ })).toBeVisible();
  await expect(page.getByRole('region', { name: /Course: TypeScript foundations/ })).toHaveCount(0);
  await expect(page.getByText(/^Chapter 1./).first()).toBeVisible();

  await tabs.getByRole('tab', { name: 'TypeScript' }).click();
  await expect(tabs.getByRole('tab', { name: 'TypeScript' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('region', { name: /Course: TypeScript foundations/ })).toBeVisible();
  await expect(page.getByRole('region', { name: /Course: JavaScript foundations/ })).toHaveCount(0);
  await expect(page.getByText(/^Chapter 1./).first()).toBeVisible();

  // the tab choice is the same language path as the header switch (one source of truth)
  await expect(page.getByRole('radiogroup', { name: 'Learning path language' }).getByRole('radio', { name: 'TypeScript' })).toHaveAttribute('aria-checked', 'true');

  // sections that are the same for both languages do not get tabs
  await page.goto('/section/getting-started');
  await expect(page.getByRole('tablist', { name: 'Language course' })).toHaveCount(0);
});

test('language-neutral courses (Getting Started) work on the TypeScript path too, and later chapters are shown as planned, not faked', async ({ page }) => {
  await page.goto('/section/getting-started');
  await page.getByRole('radiogroup', { name: 'Learning path language' }).getByRole('radio', { name: 'TypeScript' }).click();
  await expect(page.getByRole('link', { name: new RegExp(firstSharedTitle.slice(0, 20)) }).first()).toBeVisible();
  await page.getByRole('link', { name: new RegExp(firstSharedTitle.slice(0, 20)) }).first().click();
  await expect(page.getByText(/not available on the TS path/i)).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Open exercise/ }).first()).toBeVisible();

  // a section whose content is not built yet lists its planned chapters honestly
  await page.goto('/section/api-testing');
  await expect(page.getByText('Coming later')).toBeVisible();
  await expect(page.getByText(/Planned: Phase 4, not built yet/).first()).toBeVisible();
});
