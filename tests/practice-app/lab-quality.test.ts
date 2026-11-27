import { describe, it, expect as vexpect, beforeAll, afterAll, beforeEach } from 'vitest';
import { chromium, expect as pw, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startPracticeApp } from '../../src/practice-app/index.js';
import { qualityLab } from '../../src/practice-app/labs/quality-lab.js';

let app: Awaited<ReturnType<typeof startPracticeApp>>;
let browser: Browser;
const contexts: BrowserContext[] = [];

beforeAll(async () => {
  app = await startPracticeApp({ port: 0 });
  browser = await chromium.launch({ headless: true });
}, 60_000);
afterAll(async () => {
  while (contexts.length) await contexts.pop()!.close();
  await browser?.close();
  await app?.close();
}, 30_000);
beforeEach(async () => {
  await fetch(app.url + '/__reset', { method: 'POST' });
  while (contexts.length) await contexts.pop()!.close();
});

async function open(path: string, mutant?: string, viewport = { width: 800, height: 600 }): Promise<Page> {
  const ctx = await browser.newContext({ viewport, extraHTTPHeaders: mutant ? { 'x-mutant': mutant } : {} });
  contexts.push(ctx);
  const page = await ctx.newPage();
  await page.goto(app.url + path);
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });
  return page;
}

describe('mutant registry', () => {
  it('ids start with q- and are listed by /api/mutants', async () => {
    const ids = Object.keys(qualityLab.mutants);
    vexpect(ids.length).toBe(12);
    const all = (await (await fetch(app.url + '/api/mutants')).json()) as Record<string, string>;
    for (const id of ids) {
      vexpect(id.startsWith('q-')).toBe(true);
      vexpect(all[id]).toBeTruthy();
    }
  });
  it('pages load no external resources and the index links them', async () => {
    const index = await (await fetch(app.url + '/lab.html')).text();
    for (const p of ['/lab/a11y-form.html', '/lab/i18n.html', '/lab/responsive.html', '/lab/visual.html']) {
      vexpect(index).toContain(p);
      const html = await (await fetch(app.url + p)).text();
      vexpect(/(src|href)="https?:\/\//.test(html), p).toBe(false);
      vexpect(html).toContain('href="/lab.html"');
    }
  });
});

describe('accessibility page', () => {
  const url = '/lab/a11y-form.html';
  async function tabs(p: Page, n: number) {
    const names: string[] = [];
    for (let i = 0; i < n; i++) {
      await p.keyboard.press('Tab');
      names.push(await p.evaluate(() => document.activeElement?.id || document.activeElement?.textContent?.trim() || document.activeElement?.tagName || ''));
    }
    return names;
  }
  it('healthy: labels, button, landmarks, alt, status, tab order', async () => {
    const p = await open(url);
    await pw(p.getByRole('banner')).toBeVisible();
    await pw(p.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await pw(p.getByRole('main')).toBeVisible();
    await pw(p.getByRole('img', { name: 'Academy logo' })).toBeVisible();
    await p.getByRole('button', { name: 'Create account' }).click();
    await pw(p.getByRole('status')).toHaveText('Please fill in every field and accept the terms.');
    await p.getByLabel('Full name').fill('Sam Test');
    await p.getByLabel('Email address').fill('sam@example.test');
    await p.getByLabel('Password').fill('longenough1');
    await p.getByLabel('I accept the terms').check();
    await p.getByRole('button', { name: 'Create account' }).click();
    await pw(p.getByTestId('form-status')).toHaveText('Account created for sam@example.test');
    // keyboard order: 2 nav links, then the fields, then the buttons
    await p.reload();
    const order = await tabs(p, 9);
    vexpect(order).toEqual(['Back to labs', 'Sign up', 'Help', 'fullname', 'email', 'password', 'terms', 'Create account', 'help-open']);
  });
  it('healthy: dialog is keyboard operable and returns focus', async () => {
    const p = await open(url);
    await p.getByRole('button', { name: 'Open help' }).focus();
    await p.keyboard.press('Enter');
    const dialog = p.getByRole('dialog', { name: 'Help' });
    await pw(dialog).toBeVisible();
    await pw(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
    await p.keyboard.press('Tab');
    await pw(dialog.getByRole('button', { name: 'Contact support' })).toBeFocused();
    await p.keyboard.press('Escape');
    await pw(dialog).toBeHidden();
    await pw(p.getByRole('button', { name: 'Open help' })).toBeFocused();
  });
  it('mutant q-a11y-no-label', async () => {
    const p = await open(url, 'q-a11y-no-label');
    await pw(p.getByLabel('Full name')).toHaveCount(0);
    await pw(p.getByPlaceholder('Full name')).toBeVisible();
  });
  it('mutant q-a11y-div-button', async () => {
    const p = await open(url, 'q-a11y-div-button');
    await pw(p.getByRole('button', { name: 'Create account' })).toHaveCount(0);
    vexpect(await p.getByTestId('submit-button').getAttribute('tabindex')).toBeNull();
  });
  it('mutant q-a11y-no-alt', async () => {
    const p = await open(url, 'q-a11y-no-alt');
    await pw(p.getByRole('img', { name: 'Academy logo' })).toHaveCount(0);
    vexpect(await p.getByTestId('logo').getAttribute('alt')).toBeNull();
  });
  it('mutant q-a11y-focus-trap-broken', async () => {
    const p = await open(url, 'q-a11y-focus-trap-broken');
    await p.getByRole('button', { name: 'Open help' }).click();
    const dialog = p.getByRole('dialog', { name: 'Help' });
    await p.keyboard.press('Escape');
    await pw(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Close' }).click();
    await pw(dialog).toBeHidden();
    await pw(p.getByRole('button', { name: 'Open help' })).not.toBeFocused();
  });
  it('mutant q-a11y-tab-order', async () => {
    const p = await open(url, 'q-a11y-tab-order');
    const order = await tabs(p, 4);
    vexpect(order).not.toEqual(['Back to labs', 'Sign up', 'Help', 'fullname']);
    vexpect(order[0]).toBe('Create account');
  });
});

describe('i18n page', () => {
  const text = async (p: Page, id: string) => ((await p.getByTestId(id).innerText()) ?? '').trim();
  it('healthy: en, de, ar', async () => {
    const en = await open('/lab/i18n.html?lang=en');
    vexpect(await en.locator('html').getAttribute('lang')).toBe('en');
    vexpect(await en.locator('html').getAttribute('dir')).toBe('ltr');
    vexpect(await text(en, 'price')).toBe('$1,234.50');
    vexpect(await text(en, 'release-date')).toBe('March 5, 2026');
    vexpect(await text(en, 'review-count')).toBe('3 reviews');
    await pw(en.getByRole('button', { name: 'Add to cart' })).toBeVisible();

    const one = await open('/lab/i18n.html?lang=en&count=1');
    vexpect(await text(one, 'review-count')).toBe('1 review');

    const de = await open('/lab/i18n.html?lang=de');
    vexpect(await de.locator('html').getAttribute('lang')).toBe('de');
    vexpect((await text(de, 'price')).replace(/\s/g, ' ')).toBe('1.234,50 €');
    vexpect(await text(de, 'release-date')).toBe('5. März 2026');
    vexpect(await text(de, 'review-count')).toBe('3 Bewertungen');
    await pw(de.getByRole('button', { name: 'In den Warenkorb' })).toBeVisible();

    const ar = await open('/lab/i18n.html?lang=ar');
    vexpect(await ar.locator('html').getAttribute('lang')).toBe('ar');
    vexpect(await ar.locator('html').getAttribute('dir')).toBe('rtl');
    await pw(ar.locator('html')).toHaveAttribute('dir', 'rtl');
    vexpect(await text(ar, 'price')).toContain('١٬٢٣٤٫٥٠');
    vexpect(await text(ar, 'release-date')).toContain('مارس');
    vexpect(await text(ar, 'review-count')).toContain('تقييمات');
    vexpect(await ar.evaluate(() => getComputedStyle(document.body).direction)).toBe('rtl');
  });
  it('mutant q-i18n-hardcoded-english', async () => {
    const de = await open('/lab/i18n.html?lang=de', 'q-i18n-hardcoded-english');
    await pw(de.getByTestId('add-to-cart')).toHaveText('Add to cart');
    const ar = await open('/lab/i18n.html?lang=ar', 'q-i18n-hardcoded-english');
    await pw(ar.getByTestId('add-to-cart')).not.toHaveText('Add to cart');
  });
  it('mutant q-i18n-no-rtl', async () => {
    const ar = await open('/lab/i18n.html?lang=ar', 'q-i18n-no-rtl');
    vexpect(await ar.locator('html').getAttribute('dir')).toBeNull();
    const en = await open('/lab/i18n.html?lang=en', 'q-i18n-no-rtl');
    vexpect(await en.locator('html').getAttribute('dir')).toBe('ltr');
  });
  it('mutant q-i18n-date-format', async () => {
    const de = await open('/lab/i18n.html?lang=de', 'q-i18n-date-format');
    vexpect(await text(de, 'release-date')).toBe('03/05/2026');
  });
});

describe('responsive page', () => {
  const small = { width: 375, height: 700 };
  const wide = { width: 1024, height: 700 };
  const overflows = (p: Page) => p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  it('healthy: desktop menu, mobile hamburger, cards, no overflow', async () => {
    const d = await open('/lab/responsive.html', undefined, wide);
    await pw(d.getByRole('link', { name: 'Products' })).toBeVisible();
    await pw(d.getByRole('button', { name: 'Menu' })).toBeHidden();
    await pw(d.locator('thead')).toBeVisible();
    vexpect(await overflows(d)).toBe(false);

    const edge = await open('/lab/responsive.html', undefined, { width: 768, height: 700 });
    await pw(edge.getByRole('link', { name: 'Products' })).toBeVisible();
    await pw(edge.getByRole('button', { name: 'Menu' })).toBeHidden();

    const m = await open('/lab/responsive.html', undefined, small);
    await pw(m.getByRole('link', { name: 'Products' })).toBeHidden();
    const burger = m.getByRole('button', { name: 'Menu' });
    await pw(burger).toBeVisible();
    await pw(burger).toHaveAttribute('aria-expanded', 'false');
    await burger.click();
    await pw(burger).toHaveAttribute('aria-expanded', 'true');
    await pw(m.getByRole('link', { name: 'Products' })).toBeVisible();
    await pw(m.locator('thead')).toBeHidden();
    await pw(m.getByTestId('order-row')).toHaveCount(4);
    await pw(m.getByTestId('order-row').first().locator('td').first()).toHaveAttribute('data-label', 'Order');
    vexpect(await m.getByTestId('order-row').first().evaluate((e) => getComputedStyle(e).display)).toBe('block');
    vexpect(await overflows(m)).toBe(false);
  });
  it('mutant q-resp-menu-missing-mobile', async () => {
    const m = await open('/lab/responsive.html', 'q-resp-menu-missing-mobile', small);
    await pw(m.getByRole('button', { name: 'Menu' })).toHaveCount(0);
    await pw(m.getByRole('link', { name: 'Products' })).toBeHidden();
    const d = await open('/lab/responsive.html', 'q-resp-menu-missing-mobile', wide);
    await pw(d.getByRole('link', { name: 'Products' })).toBeVisible();
  });
  it('mutant q-resp-overflow', async () => {
    const m = await open('/lab/responsive.html', 'q-resp-overflow', small);
    vexpect(await overflows(m)).toBe(true);
  });
});

describe('visual page', () => {
  const shot = (p: Page) => p.screenshot({ mask: [p.getByTestId('dynamic-region')], animations: 'disabled' });
  it('healthy: stable once the dynamic region is masked; mutants differ', async () => {
    const a = await open('/lab/visual.html');
    const first = await shot(a);
    await pw(a.getByTestId('dynamic-region')).not.toHaveText('Ticks: 0');
    const second = await shot(a);
    vexpect(second.equals(first)).toBe(true);
    const b = await open('/lab/visual.html');
    vexpect((await shot(b)).equals(first)).toBe(true);
    // unmasked, the live region changes the picture
    const raw = await a.screenshot();
    await pw(a.getByTestId('dynamic-region')).not.toHaveText(await a.getByTestId('dynamic-region').innerText());
    vexpect((await a.screenshot()).equals(raw)).toBe(false);
  });
  it('mutant q-visual-shifted-logo', async () => {
    const h = await shot(await open('/lab/visual.html'));
    const m = await open('/lab/visual.html', 'q-visual-shifted-logo');
    vexpect((await shot(m)).equals(h)).toBe(false);
    vexpect((await m.getByTestId('logo').boundingBox())!.x).toBe(48);
  });
  it('mutant q-visual-color-change', async () => {
    const h = await shot(await open('/lab/visual.html'));
    const m = await open('/lab/visual.html', 'q-visual-color-change');
    vexpect((await shot(m)).equals(h)).toBe(false);
  });
});
