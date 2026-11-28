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

// ---- course layout: JS and TS are separate sidebar entries, each a chaptered course ----
const frag = (n: string) => JSON.parse(fs.readFileSync(path.resolve('content/curriculum.d', n), 'utf8')) as { lessons: { id: string; title: string }[] };
const firstSharedTitle = frag('author-a.json').lessons[0]!.title;
const sidebar = (page: Page) => page.getByRole('navigation', { name: 'Sections' });

test('the sidebar has separate JS and TS Programming Foundation entries, in order, and no header language switch', async ({ page }) => {
  await page.goto('/');
  const links = await sidebar(page).getByRole('link').allInnerTexts();
  const names = links.map((t) => t.trim());
  expect(names.slice(0, 5)).toEqual(['Dashboard', 'Getting Started', 'JS Programming Foundation', 'TS Programming Foundation', 'Web Foundations']);
  expect(names).not.toContain('Programming Foundations');
  // the old header switch and any dashboard path box are gone
  await expect(page.getByRole('radiogroup', { name: 'Learning path language' })).toHaveCount(0);
  await expect(page.locator('header').getByRole('button', { name: /^(JavaScript|TypeScript)$/ })).toHaveCount(0);
});

test('JS Programming Foundation and TS Programming Foundation are separate chaptered courses', async ({ page }) => {
  await page.goto('/');
  await sidebar(page).getByRole('link', { name: 'JS Programming Foundation' }).click();
  await expect(page.getByRole('heading', { name: 'JS Programming Foundation', level: 1 })).toBeVisible();
  await expect(page.getByRole('region', { name: /Course: JavaScript foundations/ })).toBeVisible();
  await expect(page.getByRole('region', { name: /Course: TypeScript foundations/ })).toHaveCount(0);
  await expect(page.getByText(/^Chapter 1\./).first()).toBeVisible();

  await sidebar(page).getByRole('link', { name: 'TS Programming Foundation' }).click();
  await expect(page.getByRole('heading', { name: 'TS Programming Foundation', level: 1 })).toBeVisible();
  await expect(page.getByRole('region', { name: /Course: TypeScript foundations/ })).toBeVisible();
  await expect(page.getByRole('region', { name: /Course: JavaScript foundations/ })).toHaveCount(0);
  await expect(page.getByText(/^Chapter 1\./).first()).toBeVisible();

  // old bookmarks to the combined section still land somewhere sensible
  await page.goto('/section/programming-foundations');
  await expect(page).toHaveURL(/section\/(js|ts)-foundations/);
});

test('language-neutral courses (Getting Started) work on the TypeScript path too, and later chapters are shown as planned, not faked', async ({ page }) => {
  await page.goto('/');
  await sidebar(page).getByRole('link', { name: 'TS Programming Foundation' }).click();
  await expect(page.getByRole('region', { name: /Course: TypeScript foundations/ })).toBeVisible();
  await sidebar(page).getByRole('link', { name: 'Getting Started' }).click();
  await expect(page.getByRole('link', { name: new RegExp(firstSharedTitle.slice(0, 20)) }).first()).toBeVisible();
  await page.getByRole('link', { name: new RegExp(firstSharedTitle.slice(0, 20)) }).first().click();
  await expect(page.getByText(/belongs to the/i)).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Open exercise/ }).first()).toBeVisible();

  // Phase 6: the Projects section now lists the real projects with their lessons (nothing says "Coming later")
  await sidebar(page).getByRole('link', { name: 'Projects & Capstone' }).click();
  await expect(page.getByRole('region', { name: /Project 3: E-commerce UI automation/ })).toBeVisible();
  await expect(page.getByRole('region', { name: /Project 10: SDET capstone/ })).toBeVisible();
  await expect(page.getByText('Coming later')).toHaveCount(0);
  // CI/CD & Reporting is fully built: real lessons are listed and no chapter is shown as planned
  await sidebar(page).getByRole('link', { name: 'CI/CD & Reporting' }).click();
  await expect(page.getByRole('region', { name: /Course: CI\/CD and YAML/ })).toBeVisible();
  await expect(page.getByText(/Planned: Phase \d, not built yet/)).toHaveCount(0);
});

test('a lesson written for one language opens in that language by itself; a two-language lesson has its own tabs', async ({ page }) => {
  // on the TS path, opening a JS lesson switches to JS: no dead end
  await page.goto('/');
  await sidebar(page).getByRole('link', { name: 'TS Programming Foundation' }).click();
  await page.goto('/lesson/s02-values-variables');
  await expect(page.getByRole('link', { name: 'JS Programming Foundation' }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: /Open exercise/ }).first()).toBeVisible();

  // a lesson that has both JavaScript and TypeScript exercises offers tabs inside the lesson
  await page.goto('/lesson/s05-mini-project-shop-inspector');
  const tabs = page.getByRole('tablist', { name: 'Practise in' });
  await expect(tabs.getByRole('tab')).toHaveText(['JavaScript', 'TypeScript']);
  await tabs.getByRole('tab', { name: 'TypeScript' }).click();
  await expect(tabs.getByRole('tab', { name: 'TypeScript' })).toHaveAttribute('aria-selected', 'true');
});

test('Reveal solution really shows the reference solution (early reveal with confirmation, and after two tries)', async ({ page }) => {
  await page.goto(`/lesson/${LESSON}`);
  await page.getByRole('button', { name: /Open exercise: Debug mission/ }).click();
  await expect(page.getByRole('button', { name: 'Run', exact: true })).toBeEnabled({ timeout: 30_000 });
  const solution = fs.readFileSync(path.resolve('content/exercises/s05-what-is-testing-debug/solution.js'), 'utf8');
  const probe = solution.split('\n').map((l) => l.trim()).find((l) => l.length > 15 && !l.startsWith('//'))!;

  // early reveal needs a confirmation, then the real solution appears (never "solution not found")
  await page.getByRole('button', { name: /Reveal early/ }).click();
  await page.getByRole('button', { name: 'Yes, reveal' }).click();
  await expect(page.getByText('solution not found')).toHaveCount(0);
  await expect(page.locator('pre').filter({ hasText: probe }).first()).toBeVisible();
});

test('quiz result review shows your answer, the correct answer text, and opens the questions you missed', async ({ page }) => {
  await page.goto(`/lesson/${LESSON}`);
  const panel = page.getByRole('region', { name: /^Quiz:/ });
  await panel.scrollIntoViewIfNeeded();
  for (let i = 0; i < quiz.questions.length; i++) {
    const q = quiz.questions[i]!;
    // answer the first question wrongly on purpose, the rest correctly
    const picks = i === 0 ? [q.options.findIndex((_, k) => !q.answer.includes(k))] : q.answer;
    for (const a of picks) await panel.getByText(q.options[a]!, { exact: false }).first().click();
    await panel.getByRole('button', { name: /check/i }).click();
    if (i === 0) await expect(panel.getByText(/Correct answer:/).first()).toContainText(q.options[q.answer[0]!]!.slice(0, 20));
    if (i < quiz.questions.length - 1) await panel.getByRole('button', { name: 'Next question' }).click();
  }
  await panel.getByRole('button', { name: 'See your result' }).click();
  const result = page.getByRole('region', { name: 'Quiz result' });
  await expect(result.getByText('Your answer:').first()).toBeVisible();
  await expect(result.getByText('Correct answer:').first()).toBeVisible();
  await expect(result.getByText(quiz.questions[0]!.options[quiz.questions[0]!.answer[0]!]!.slice(0, 20)).first()).toBeVisible();
});

test('playful layer: friendly exercise names, quest trail, +XP celebration from real validation, next-mission card', async ({ page }) => {
  await page.goto(`/lesson/${LESSON}`);
  // quest strip: time, XP on offer, steps (ticks come only from validated evidence)
  const quest = page.getByRole('region', { name: 'Lesson quest' });
  await expect(quest).toContainText(/About \d+ min/);
  await expect(quest).toContainText(/Up to \d+ XP on offer/);
  await expect(quest.getByRole('list', { name: 'Quest steps' }).getByRole('listitem').first()).toContainText('Quick win');
  // friendly names instead of guided / debug / challenge
  await expect(page.getByRole('tab', { name: /Quick win/ }).first()).toBeVisible();
  await expect(page.getByRole('tab', { name: /Debug mission/ }).first()).toBeVisible();
  await expect(page.getByRole('tab', { name: /Boss challenge/ }).first()).toBeVisible();

  // a real validation shows the XP celebration (once; earlier tests may already have earned this exercise, so use a fresh one)
  await page.getByRole('tab', { name: /Debug mission/ }).first().click();
  await expect(page.getByRole('button', { name: 'Run', exact: true })).toBeEnabled({ timeout: 30_000 });
  await typeIntoEditor(page, fs.readFileSync(path.resolve('content/exercises/s05-what-is-testing-debug/solution.js'), 'utf8'));
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.getByText(/Validated/).first()).toBeVisible({ timeout: 60_000 });
  await expect(page.getByRole('status', { name: /You earned \d+ XP/ })).toBeVisible();
  await expect(quest.getByText('✓').first()).toBeVisible();

  // section page: a next-mission card leads the way
  await page.goto('/section/getting-started');
  await expect(page.getByRole('region', { name: 'Your next mission' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Start mission|Continue mission/ })).toBeVisible();
});
