import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium, expect as pw } from '@playwright/test';
import type { Browser, BrowserContext, Page } from '@playwright/test';
import { startPracticeApp } from '../../src/practice-app/index.js';
import { MUTANTS } from '../../src/practice-app/mutants.js';
import { elementsB } from '../../src/practice-app/labs/elements-b.js';

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });
let app: Awaited<ReturnType<typeof startPracticeApp>>;
let browser: Browser;
const contexts: BrowserContext[] = [];

beforeAll(async () => {
  app = await startPracticeApp({ port: 0 });
  browser = await chromium.launch();
});
afterAll(async () => {
  await browser?.close();
  await app?.close();
});
beforeEach(async () => {
  await fetch(app.url + '/__reset', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
});

async function ctxFor(mutant?: string, viewport?: { width: number; height: number }): Promise<BrowserContext> {
  const c = await browser.newContext({
    baseURL: app.url,
    ...(viewport ? { viewport } : {}),
    ...(mutant ? { extraHTTPHeaders: { 'x-mutant': mutant } } : {}),
  });
  contexts.push(c);
  return c;
}
async function open(pagePath: string, mutant?: string, viewport?: { width: number; height: number }): Promise<Page> {
  const c = await ctxFor(mutant, viewport);
  const page = await c.newPage();
  await page.goto(pagePath);
  await pw(page.locator('body')).toHaveAttribute('data-ready', 'true');
  return page;
}
afterAll(async () => {
  for (const c of contexts) await c.close().catch(() => undefined);
});


describe('elements-b registry', () => {
  it('registers 10 lab- mutants, all known to the app', () => {
    const ids = Object.keys(elementsB.mutants);
    expect(ids.length).toBe(10);
    for (const id of ids) {
      expect(id.startsWith('lab-')).toBe(true);
      expect(MUTANTS[id]).toBeTruthy();
    }
  });
  it('page files have no http(s):// resources', () => {
    const dir = path.join(import.meta.dirname, '..', '..', 'src', 'practice-app', 'public');
    const files = readdirSync(dir).filter((f) => /^lab-(b|tables|menus|shadow|rich|dynamic|workflow|pay|card)/.test(f));
    expect(files.length).toBeGreaterThanOrEqual(20);
    for (const f of files) expect(readFileSync(path.join(dir, f), 'utf8'), f).not.toMatch(/https?:\/\//);
  });
});

describe('elements-b API', () => {
  it('people: paging, sorting, filtering', async () => {
    const j = async (qs: string) => (await fetch(app.url + '/api/lab/people' + qs)).json() as Promise<{ rows: { name: string; age: number }[]; total: number; totalPages: number; page: number }>;
    const p1 = await j('?page=1');
    expect(p1).toMatchObject({ total: 25, totalPages: 5, page: 1 });
    expect(p1.rows.length).toBe(5);
    expect((await j('?page=5')).rows.length).toBe(5);
    expect((await j('?sort=name')).rows[0]?.name).toBe('Ada Lovelace');
    expect((await j('?sort=-name')).rows[0]?.name).toBe('Yukihiro Matsumoto');
    expect((await j('?sort=age')).rows[0]?.age).toBe(36);
    const f = await j('?q=LONDON');
    expect(f.total).toBe(4);
    expect((await j('?q=nobody-here')).rows).toEqual([]);
    expect((await j('?page=99')).page).toBe(5);
  });
  it('people sort mutant reverses order', async () => {
    const r = await fetch(app.url + '/api/lab/people?sort=name', { headers: { 'x-mutant': 'lab-table-sort-reversed' } });
    expect(((await r.json()) as { rows: { name: string }[] }).rows[0]?.name).toBe('Yukihiro Matsumoto');
  });
  it('feed: 5 pages of 10 then end; mutant stops after page 2', async () => {
    type Feed = { items: { id: number }[]; nextCursor: string | null };
    const f = async (c: string, h: Record<string, string> = {}) => (await (await fetch(app.url + '/api/lab/feed?cursor=' + c, { headers: h })).json()) as Feed;
    const a = await f('0');
    expect(a.items.length).toBe(10);
    expect(a.nextCursor).toBe('10');
    expect((await f('40')).nextCursor).toBeNull();
    expect((await f('10')).nextCursor).toBe('20');
    expect((await f('10', { 'x-mutant': 'lab-scroll-stops-page2' })).nextCursor).toBeNull();
    expect((await fetch(app.url + '/api/lab/feed?cursor=abc')).status).toBe(400);
  });
  it('workflow API: decline, pay, confirm, per-cookie isolation', async () => {
    const hdr = { 'content-type': 'application/json' };
    const first = await fetch(app.url + '/api/lab/workflow/state');
    const cookie = (first.headers.get('set-cookie') ?? '').split(';')[0] ?? '';
    expect(cookie).toMatch(/^labwf=/);
    const bad = await fetch(app.url + '/api/lab/workflow/pay', { method: 'POST', headers: { ...hdr, cookie }, body: JSON.stringify({ card: '1111' }) });
    expect(bad.status).toBe(402);
    const ok = await fetch(app.url + '/api/lab/workflow/pay', { method: 'POST', headers: { ...hdr, cookie }, body: JSON.stringify({ card: '4242 4242 4242 4242' }) });
    expect(await ok.json()).toEqual({ orderId: 'ORD-1001' });
    const wrong = await fetch(app.url + '/api/lab/workflow/confirm', { method: 'POST', headers: { ...hdr, cookie }, body: JSON.stringify({ orderId: 'ORD-9' }) });
    expect(wrong.status).toBe(409);
    await fetch(app.url + '/api/lab/workflow/confirm', { method: 'POST', headers: { ...hdr, cookie }, body: JSON.stringify({ orderId: 'ORD-1001' }) });
    expect(await (await fetch(app.url + '/api/lab/workflow/state', { headers: { cookie } })).json()).toEqual({ confirmed: 'ORD-1001' });
    expect(await (await fetch(app.url + '/api/lab/workflow/state')).json()).toEqual({ confirmed: null });
  });
});

describe('lab-tables', () => {
  const names = (page: Page) => page.locator('#people-body tr:not(.details-row) td:nth-child(2)');

  it('healthy: sort, filter, empty state, paging', async () => {
    const page = await open('/lab-tables.html');
    await pw(page.getByRole('row', { name: /Ada Lovelace/ })).toBeVisible();
    await page.getByRole('button', { name: 'Name', exact: true }).click();
    await pw(page.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('aria-sort', 'ascending');
    await pw(names(page).first()).toHaveText('Ada Lovelace');
    await page.getByRole('button', { name: 'Name', exact: true }).click();
    await pw(page.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('aria-sort', 'descending');
    await pw(names(page).first()).toHaveText('Yukihiro Matsumoto');
    await page.getByRole('button', { name: 'Clear filter' }).click();
    await page.getByLabel('Filter people').fill('london');
    await pw(page.getByTestId('people-status')).toHaveText('Showing 4 of 4 people.');
    await pw(names(page)).toHaveCount(4);
    await page.getByLabel('Filter people').fill('zzz');
    await pw(page.getByTestId('empty-state')).toBeVisible();
    await pw(page.getByTestId('people-status')).toHaveText('No people found.');
    await page.getByRole('button', { name: 'Clear filter' }).click();
    await pw(page.getByTestId('empty-state')).toBeHidden();
    await pw(page.getByTestId('page-info')).toHaveText('Page 1 of 5');
    await page.getByRole('button', { name: 'Next page' }).click();
    await pw(page.getByTestId('page-info')).toHaveText('Page 2 of 5');
    await pw(names(page).first()).toHaveText('Margaret Hamilton');
    await pw(page.getByRole('button', { name: 'Previous page' })).toBeEnabled();
  });

  it('healthy: row actions, select all, edit, details', async () => {
    const page = await open('/lab-tables.html');
    const grace = page.getByRole('row', { name: /Grace Hopper/ });
    await grace.getByRole('button', { name: 'Delete' }).click();
    await pw(page.getByRole('row', { name: /Grace Hopper/ })).toHaveCount(0);
    await pw(page.getByRole('row', { name: /Alan Turing/ })).toBeVisible();
    await pw(page.getByTestId('people-status')).toHaveText('Deleted Grace Hopper. 4 people on this page.');
    await page.getByLabel('Select all rows').check();
    await pw(page.getByTestId('selected-count')).toHaveText('4 selected');
    await pw(page.getByRole('checkbox', { name: 'Select Linus Torvalds' })).toBeChecked();
    await page.getByLabel('Select all rows').uncheck();
    await pw(page.getByTestId('selected-count')).toHaveText('0 selected');
    await page.getByRole('checkbox', { name: 'Select Ada Lovelace' }).check();
    await page.getByRole('button', { name: 'Delete selected' }).click();
    await pw(page.getByTestId('people-status')).toHaveText('Deleted 1 selected person.');
    await pw(page.getByRole('row', { name: /Ada Lovelace/ })).toHaveCount(0);
    await page.getByRole('button', { name: 'Reload rows' }).click();
    await pw(page.getByRole('row', { name: /Grace Hopper/ })).toBeVisible();
    const alan = page.getByRole('row', { name: /Alan Turing/ });
    await alan.getByRole('button', { name: 'Edit' }).click();
    await alan.getByRole('textbox', { name: 'City' }).fill('Cambridge');
    await alan.getByRole('button', { name: 'Save' }).click();
    await pw(page.getByRole('row', { name: /Alan Turing/ })).toContainText('Cambridge');
    await page.getByRole('row', { name: /Katherine Johnson/ }).getByRole('button', { name: 'Details' }).click();
    await pw(page.getByRole('table', { name: 'Orders for Katherine Johnson' })).toBeVisible();
  });

  it('healthy: div grid and virtual list', async () => {
    const page = await open('/lab-tables.html');
    await page.getByRole('grid', { name: 'Product grid' }).getByRole('row', { name: /Monitor/ }).getByRole('gridcell', { name: '$180' }).click();
    await pw(page.getByTestId('grid-status')).toHaveText('Selected cell: $180 (Monitor, Price)');
    await pw(page.getByRole('listitem').filter({ hasText: /^Item 1$/ })).toBeVisible();
    await pw(page.getByRole('listitem').filter({ hasText: /^Item 500$/ })).toHaveCount(0);
    await page.getByRole('list', { name: 'Long list' }).evaluate((el) => { el.scrollTop = 25 * 499; });
    await pw(page.getByRole('listitem').filter({ hasText: /^Item 500$/ })).toBeVisible();
    await pw(page.getByRole('listitem').filter({ hasText: /^Item 1$/ })).toHaveCount(0);
  });

  it('mutant lab-table-sort-reversed', async () => {
    const page = await open('/lab-tables.html', 'lab-table-sort-reversed');
    await page.getByRole('button', { name: 'Name', exact: true }).click();
    await pw(page.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('aria-sort', 'ascending');
    await pw(names(page).first()).toHaveText('Yukihiro Matsumoto');
  });

  it('mutant lab-table-delete-wrong-row', async () => {
    const page = await open('/lab-tables.html', 'lab-table-delete-wrong-row');
    await page.getByRole('row', { name: /Grace Hopper/ }).getByRole('button', { name: 'Delete' }).click();
    await pw(page.getByRole('row', { name: /Alan Turing/ })).toHaveCount(0);
    await pw(page.getByRole('row', { name: /Grace Hopper/ })).toBeVisible();
    await pw(page.getByTestId('people-status')).toHaveText('Deleted Alan Turing. 4 people on this page.');
  });

  it('mutant lab-table-select-all-misses-last', async () => {
    const page = await open('/lab-tables.html', 'lab-table-select-all-misses-last');
    await page.getByLabel('Select all rows').check();
    await pw(page.getByTestId('selected-count')).toHaveText('4 selected');
    await pw(page.getByRole('checkbox', { name: 'Select Linus Torvalds' })).not.toBeChecked();
  });
});

describe('lab-menus', () => {
  it('healthy: hover menu, nested submenu, keyboard', async () => {
    const page = await open('/lab-menus.html');
    const nav = page.getByRole('navigation', { name: 'Main menu' });
    await pw(page.getByRole('menu', { name: 'Products' })).toBeHidden();
    await nav.getByRole('menuitem', { name: 'Products' }).hover();
    await pw(page.getByRole('menu', { name: 'Products' })).toBeVisible();
    await nav.getByRole('menuitem', { name: 'Accessories' }).hover();
    await pw(page.getByRole('menu', { name: 'Accessories' })).toBeVisible();
    await page.getByRole('menuitem', { name: 'Chargers' }).click();
    await pw(page.getByTestId('menu-choice')).toHaveText('You chose: Chargers');
    await pw(page.getByRole('menu', { name: 'Products' })).toBeHidden();
    await nav.getByRole('menuitem', { name: 'Products' }).focus();
    await page.keyboard.press('ArrowDown');
    await pw(page.getByRole('menuitem', { name: 'Laptops' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await pw(page.getByRole('menuitem', { name: 'Accessories' })).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await pw(page.getByRole('menuitem', { name: 'Cables' })).toBeFocused();
    await page.keyboard.press('Enter');
    await pw(page.getByTestId('menu-choice')).toHaveText('You chose: Cables');
  });

  it('healthy: click menu and context menu', async () => {
    const page = await open('/lab-menus.html');
    await page.getByRole('button', { name: 'Actions' }).click();
    await page.getByRole('menuitem', { name: 'Duplicate' }).click();
    await pw(page.getByTestId('menu-choice')).toHaveText('You chose: Duplicate');
    await pw(page.getByRole('menu', { name: 'Actions menu' })).toBeHidden();
    await page.getByTestId('context-area').click({ button: 'right' });
    await pw(page.getByRole('menu', { name: 'Context menu' })).toBeVisible();
    await page.getByRole('menuitem', { name: 'Paste' }).click();
    await pw(page.getByTestId('menu-choice')).toHaveText('You chose: Paste');
  });

  it('healthy: tabs, accordion, tooltip, breadcrumb, pagination', async () => {
    const page = await open('/lab-menus.html');
    await page.getByRole('tab', { name: 'Security' }).click();
    await pw(page.getByRole('tab', { name: 'Security' })).toHaveAttribute('aria-selected', 'true');
    await pw(page.getByRole('tabpanel')).toHaveText('Security panel: your password and sign-in checks.');
    await page.keyboard.press('ArrowRight');
    await pw(page.getByRole('tab', { name: 'Billing' })).toBeFocused();
    await pw(page.getByRole('tabpanel')).toContainText('Billing panel');
    const q = page.getByRole('button', { name: 'What is a locator?' });
    await q.click();
    await pw(q).toHaveAttribute('aria-expanded', 'true');
    await pw(page.getByText('A locator is a way to find one thing on the page.')).toBeVisible();
    await q.click();
    await pw(page.getByText('A locator is a way to find one thing on the page.')).toBeHidden();
    await page.getByRole('button', { name: 'Help' }).hover();
    await pw(page.getByRole('tooltip')).toHaveText('Saves your changes to the list.');
    await page.mouse.move(0, 0);
    await pw(page.getByRole('tooltip')).toBeHidden();
    await pw(page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Shoes' })).toHaveAttribute('aria-current', 'page');
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await pw(page.getByTestId('pager-status')).toHaveText('Showing page 2 of 3');
    await page.getByRole('button', { name: 'Page 3' }).click();
    await pw(page.getByRole('button', { name: 'Page 3' })).toHaveAttribute('aria-current', 'page');
    await pw(page.getByRole('button', { name: 'Next', exact: true })).toBeDisabled();
  });

  it('healthy: toast disappears, progress, carousel, stepper', async () => {
    const page = await open('/lab-menus.html');
    await page.getByRole('button', { name: 'Save settings' }).click();
    await pw(page.getByTestId('toast')).toHaveText('Settings saved.');
    await pw(page.getByTestId('toast')).toBeHidden({ timeout: 6000 });
    await page.getByRole('button', { name: 'Start progress' }).click();
    await pw(page.getByRole('progressbar', { name: 'Download progress' })).toHaveAttribute('aria-valuenow', '100', { timeout: 10_000 });
    await pw(page.getByTestId('progress-text')).toHaveText('Progress: 100% (done)');
    await page.getByRole('button', { name: 'Next slide' }).click();
    await pw(page.getByTestId('carousel-status')).toHaveText('Slide 2 of 3');
    await pw(page.getByText('Slide two: a green frog')).toBeVisible();
    await page.getByRole('button', { name: 'Previous slide' }).click();
    await page.getByRole('button', { name: 'Previous slide' }).click();
    await pw(page.getByTestId('carousel-status')).toHaveText('Slide 3 of 3');
    await page.getByRole('button', { name: 'Next step' }).click();
    await pw(page.getByTestId('stepper-status')).toHaveText('Step 2 of 3: Address');
    await pw(page.getByRole('listitem').filter({ hasText: 'Address' })).toHaveAttribute('aria-current', 'step');
  });

  it('mutant lab-menu-submenu-no-hover', async () => {
    const page = await open('/lab-menus.html', 'lab-menu-submenu-no-hover');
    await page.getByRole('menuitem', { name: 'Products' }).hover();
    await pw(page.getByRole('menu', { name: 'Products' })).toBeVisible();
    await page.getByRole('menuitem', { name: 'Accessories' }).hover();
    await page.waitForTimeout(500);
    await pw(page.getByRole('menu', { name: 'Accessories' })).toBeHidden();
  });

  it('mutant lab-tabs-panel-not-switching', async () => {
    const page = await open('/lab-menus.html', 'lab-tabs-panel-not-switching');
    await page.getByRole('tab', { name: 'Security' }).click();
    await pw(page.getByRole('tab', { name: 'Security' })).toHaveAttribute('aria-selected', 'true');
    await pw(page.getByRole('tabpanel')).toHaveText('Profile panel: your name and photo.');
  });
});

describe('lab-shadow-svg-canvas', () => {
  it('healthy: shadow DOM, nested shadow, svg, canvas', async () => {
    const page = await open('/lab-shadow-svg-canvas.html');
    const card = page.getByTestId('contact-card');
    await card.getByLabel('Your name').fill('Sam');
    await card.getByRole('button', { name: 'Greet' }).click();
    await pw(card.getByRole('alert')).toHaveText('Hello, Sam!');
    await page.getByRole('button', { name: 'Like' }).click();
    await page.getByRole('button', { name: 'Like' }).click();
    await pw(page.getByText('Likes: 2')).toBeVisible();
    await page.getByRole('button', { name: 'Thu: 9 sales' }).click();
    await pw(page.getByTestId('chart-status')).toHaveText('Selected bar: Thu (9 sales)');
    await pw(page.locator('#sales-chart rect[data-day]')).toHaveCount(5);
    const canvas = page.getByLabel('Colour canvas with three regions');
    await canvas.click({ position: { x: 150, y: 75 } });
    await pw(page.getByTestId('canvas-status')).toHaveText('Clicked at x=150, y=75 in the Green region');
    await canvas.click({ position: { x: 10, y: 20 } });
    await pw(page.getByTestId('canvas-status')).toHaveText('Clicked at x=10, y=20 in the Red region');
    await canvas.click({ position: { x: 250, y: 140 } });
    await pw(page.getByTestId('canvas-status')).toContainText('Blue region');
    // canvas drawings are not DOM: nothing to find inside it
    expect(await canvas.evaluate((el) => el.children.length)).toBe(0);
  });

  it('mutant lab-shadow-button-dead', async () => {
    const page = await open('/lab-shadow-svg-canvas.html', 'lab-shadow-button-dead');
    const card = page.getByTestId('contact-card');
    await card.getByLabel('Your name').fill('Sam');
    await card.getByRole('button', { name: 'Greet' }).click();
    await page.waitForTimeout(400);
    await pw(card.getByRole('alert')).toHaveText('');
  });
});

describe('lab-rich-drag', () => {
  it('healthy: rich text', async () => {
    const page = await open('/lab-rich-drag.html');
    const ed = page.getByRole('textbox', { name: 'Note editor' });
    await ed.click();
    await page.keyboard.type('Hello world');
    await pw(page.getByTestId('char-count')).toHaveText('Characters: 11');
    await page.keyboard.press('Control+A');
    await page.getByRole('button', { name: 'Bold' }).click();
    await pw(ed.locator('b')).toHaveText('Hello world');
    await page.getByRole('button', { name: 'Italic' }).click();
    await page.getByRole('button', { name: 'Show HTML' }).click();
    await pw(page.getByTestId('html-output')).toContainText('<b>');
    await pw(page.getByTestId('html-output')).toContainText('<i>');
    await page.getByRole('button', { name: 'Clear text' }).click();
    await pw(page.getByTestId('char-count')).toHaveText('Characters: 0');
  });

  it('healthy: sortable list, slider, board', async () => {
    const page = await open('/lab-rich-drag.html');
    const list = page.getByRole('list', { name: 'Task order' });
    await list.getByText('Write tests').dragTo(list.getByText('Fix bugs'));
    await pw(page.getByTestId('order-text')).toHaveText('Order: Run tests, Fix bugs, Write tests, Ship it');
    await list.getByText('Ship it').dragTo(list.getByText('Run tests'));
    await pw(page.getByTestId('order-text')).toHaveText('Order: Ship it, Run tests, Fix bugs, Write tests');

    const knob = page.getByRole('slider', { name: 'Volume' });
    await knob.scrollIntoViewIfNeeded();
    const b = (await knob.boundingBox())!;
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2 + 60, b.y + b.height / 2, { steps: 5 });
    await page.mouse.up();
    await pw(page.getByTestId('volume-text')).toHaveText('Volume: 70');
    await pw(knob).toHaveAttribute('aria-valuenow', '70');
    await knob.focus();
    await page.keyboard.press('ArrowLeft');
    await pw(page.getByTestId('volume-text')).toHaveText('Volume: 65');

    await page.getByText('Write login test').dragTo(page.getByRole('region', { name: 'Done' }));
    await pw(page.getByTestId('kanban-status')).toHaveText('Moved "Write login test" to Done.');
    await pw(page.getByRole('region', { name: 'Done' }).getByRole('listitem')).toHaveCount(2);
    await pw(page.getByRole('heading', { name: 'To do (1)' })).toBeVisible();
  });

  it('mutant lab-rich-bold-dead', async () => {
    const page = await open('/lab-rich-drag.html', 'lab-rich-bold-dead');
    const ed = page.getByRole('textbox', { name: 'Note editor' });
    await ed.click();
    await page.keyboard.type('Hello');
    await page.keyboard.press('Control+A');
    await page.getByRole('button', { name: 'Bold' }).click();
    await page.waitForTimeout(300);
    await pw(ed.locator('b')).toHaveCount(0);
  });

  it('mutant lab-drag-wrong-drop', async () => {
    const page = await open('/lab-rich-drag.html', 'lab-drag-wrong-drop');
    const list = page.getByRole('list', { name: 'Task order' });
    await list.getByText('Write tests').dragTo(list.getByText('Run tests'));
    await pw(page.getByTestId('order-text')).toHaveText('Order: Run tests, Fix bugs, Ship it, Write tests');
  });
});

describe('lab-dynamic', () => {
  it('healthy: infinite scroll reaches the end after 50 items', async () => {
    const page = await open('/lab-dynamic.html');
    await pw(page.getByTestId('feed-count')).toHaveText('Showing 10 items');
    const feed = page.getByRole('region', { name: 'Feed' });
    for (let i = 0; i < 12; i++) {
      await feed.evaluate((el) => { el.scrollTop = el.scrollHeight; });
      if (await page.getByTestId('feed-end').isVisible()) break;
      await page.waitForTimeout(250);
    }
    await pw(page.getByTestId('feed-end')).toHaveText('No more items');
    await pw(page.getByTestId('feed-count')).toHaveText('Showing 50 items');
    await pw(feed.getByText('Feed item 50')).toBeAttached();
  });

  it('healthy: lazy section, delayed content, spinner, toast', async () => {
    const page = await open('/lab-dynamic.html');
    await pw(page.getByTestId('lazy-content')).toBeHidden();
    await page.getByTestId('lazy-placeholder').scrollIntoViewIfNeeded();
    await pw(page.getByRole('heading', { name: 'Lazy section loaded' })).toBeVisible();
    await pw(page.getByTestId('daily-tip')).toHaveText(/^Tip: write one check/);
    await pw(page.getByTestId('daily-tip')).toHaveAttribute('aria-busy', 'false');
    await page.getByRole('button', { name: 'Load report' }).click();
    await pw(page.getByTestId('spinner')).toBeVisible();
    await pw(page.getByRole('heading', { name: 'Report ready' })).toBeVisible();
    await pw(page.getByTestId('spinner')).toBeHidden();
    await page.getByRole('button', { name: 'Show message' }).click();
    await pw(page.getByTestId('toast')).toHaveText('Message sent.');
    await pw(page.getByTestId('toast')).toBeHidden({ timeout: 6000 });
  });

  it('healthy: responsive nav collapses below 600px', async () => {
    const wide = await open('/lab-dynamic.html', undefined, { width: 900, height: 700 });
    await pw(wide.getByRole('link', { name: 'About' })).toBeVisible();
    await pw(wide.getByRole('button', { name: 'Menu' })).toBeHidden();
    await pw(wide.getByTestId('layout-mode')).toHaveText('Layout: wide');
    await wide.setViewportSize({ width: 500, height: 700 });
    await pw(wide.getByRole('link', { name: 'About' })).toBeHidden();
    await pw(wide.getByTestId('layout-mode')).toHaveText('Layout: narrow');
    await wide.getByRole('button', { name: 'Menu' }).click();
    await pw(wide.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'true');
    await pw(wide.getByRole('link', { name: 'About' })).toBeVisible();
  });

  it('healthy: tap, touch and keyboard shortcut', async () => {
    const c = await browser.newContext({ baseURL: app.url, hasTouch: true });
    contexts.push(c);
    const page = await c.newPage();
    await page.goto('/lab-dynamic.html');
    await pw(page.locator('body')).toHaveAttribute('data-ready', 'true');
    await page.getByTestId('tap-area').tap();
    await pw(page.getByTestId('tap-message')).toHaveText('Tapped with touch');
    await page.getByTestId('tap-area').click();
    await pw(page.getByTestId('tap-message')).toHaveText('Tapped with mouse');
    await page.locator('body').press('/');
    await pw(page.getByLabel('Search')).toBeFocused();
    await pw(page.getByTestId('shortcut-message')).toContainText('Shortcut used');
  });

  it('mutant lab-scroll-stops-page2', async () => {
    const page = await open('/lab-dynamic.html', 'lab-scroll-stops-page2');
    const feed = page.getByRole('region', { name: 'Feed' });
    for (let i = 0; i < 12; i++) {
      await feed.evaluate((el) => { el.scrollTop = el.scrollHeight; });
      if (await page.getByTestId('feed-end').isVisible()) break;
      await page.waitForTimeout(250);
    }
    await pw(page.getByTestId('feed-end')).toBeVisible();
    await pw(page.getByTestId('feed-count')).toHaveText('Showing 20 items');
  });
});

describe('lab-workflow', () => {
  async function payViaPopup(page: Page, card = '4242 4242 4242 4242') {
    const popupP = page.waitForEvent('popup');
    await page.getByRole('button', { name: 'Open payment window' }).click();
    const popup = await popupP;
    await pw(popup.getByRole('heading', { name: 'Payment window' })).toBeVisible();
    const frame = popup.frameLocator('iframe[title="Card form"]');
    await frame.getByLabel('Card number').fill(card);
    await frame.getByRole('button', { name: 'Pay now' }).click();
    return { popup, frame };
  }

  it('healthy: popup + iframe + message back, closes popup', async () => {
    const page = await open('/lab-workflow.html');
    await pw(page.getByTestId('payment-status')).toHaveText('No payment yet.');
    const { popup } = await payViaPopup(page);
    await pw.poll(() => popup.isClosed()).toBe(true);
    await pw(page.getByTestId('payment-status')).toHaveText('Payment confirmed: ORD-1001');
    await page.reload();
    await pw(page.getByTestId('payment-status')).toHaveText('Payment confirmed: ORD-1001');
  });

  it('healthy: declined card keeps the popup open', async () => {
    const page = await open('/lab-workflow.html');
    const { popup, frame } = await payViaPopup(page, '1234');
    await pw(frame.getByRole('alert')).toContainText('The card was declined');
    expect(popup.isClosed()).toBe(false);
    await pw(page.getByTestId('payment-status')).toHaveText('Waiting for payment...');
  });

  it('healthy: two browser contexts keep independent state', async () => {
    const a = await open('/lab-workflow.html');
    const { popup } = await payViaPopup(a);
    await pw.poll(() => popup.isClosed()).toBe(true);
    await pw(a.getByTestId('payment-status')).toHaveText('Payment confirmed: ORD-1001');
    const b = await open('/lab-workflow.html');
    await pw(b.getByTestId('payment-status')).toHaveText('No payment yet.');
    const second = await payViaPopup(b);
    await pw.poll(() => second.popup.isClosed()).toBe(true);
    await pw(b.getByTestId('payment-status')).toHaveText('Payment confirmed: ORD-1001');
  });

  it('mutant lab-pay-no-confirm', async () => {
    const page = await open('/lab-workflow.html', 'lab-pay-no-confirm');
    const { popup } = await payViaPopup(page);
    await pw.poll(() => popup.isClosed()).toBe(true);
    await page.waitForTimeout(500);
    await pw(page.getByTestId('payment-status')).toHaveText('Waiting for payment...');
    await page.reload();
    await pw(page.getByTestId('payment-status')).toHaveText('No payment yet.');
  });
});

describe('every page links back to /lab.html', () => {
  for (const p of ['lab-tables', 'lab-menus', 'lab-shadow-svg-canvas', 'lab-rich-drag', 'lab-dynamic', 'lab-workflow', 'lab-pay-window']) {
    it(p, async () => {
      const html = await (await fetch(`${app.url}/${p}.html`)).text();
      expect(html).toContain('href="/lab.html"');
    });
  }
});
