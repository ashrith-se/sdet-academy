import { describe, it, expect as vexpect, beforeAll, afterAll, beforeEach } from 'vitest';
import { chromium, expect as pw, type Browser, type BrowserContext, type Page, type Locator } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { startPracticeApp } from '../../src/practice-app/index.js';
import { elementsA } from '../../src/practice-app/labs/elements-a.js';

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

async function open(path: string, mutant?: string): Promise<Page> {
  const ctx = await browser.newContext({ extraHTTPHeaders: mutant ? { 'x-mutant': mutant } : {} });
  contexts.push(ctx);
  const page = await ctx.newPage();
  await page.goto(app.url + path);
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });
  return page;
}
const tid = (p: Page, id: string) => p.getByTestId(id);
const shows = (loc: Locator, text: string) => vexpect.poll(async () => (await loc.innerText()).trim(), { timeout: 5000 }).toContain(text);

describe('mutant registry', () => {
  it('ids start with lab- and have descriptions', () => {
    const ids = Object.keys(elementsA.mutants);
    vexpect(ids.length).toBeGreaterThanOrEqual(8);
    for (const id of ids) {
      vexpect(id.startsWith('lab-')).toBe(true);
      vexpect(elementsA.mutants[id]!.length).toBeGreaterThan(10);
    }
  });
  it('are listed by /api/mutants', async () => {
    const all = (await (await fetch(app.url + '/api/mutants')).json()) as Record<string, string>;
    for (const id of Object.keys(elementsA.mutants)) vexpect(all[id]).toBeTruthy();
  });
});

describe('static files', () => {
  it('load no external resources and link back to /lab.html', async () => {
    const dir = join(process.cwd(), 'src', 'practice-app', 'public');
    const files = readdirSync(dir).filter((f) => /^lab-(a-|dropdowns|dates|frame|dialogs|popup|forms|files).*\.(html|js|css)$/.test(f) || f === 'lab-a.css');
    vexpect(files.length).toBeGreaterThanOrEqual(18);
    for (const f of files) {
      const text = readFileSync(join(dir, f), 'utf8');
      vexpect(/(src|href)="https?:\/\//.test(text), f).toBe(false);
      vexpect(/url\(\s*https?:/.test(text), f).toBe(false);
      vexpect(/fetch\(\s*['"]https?:/.test(text), f).toBe(false);
    }
    for (const p of ['dropdowns', 'dates', 'frames', 'dialogs', 'forms', 'files']) {
      const html = await (await fetch(`${app.url}/lab-${p}.html`)).text();
      vexpect(html).toContain('href="/lab.html"');
    }
  });
});

describe('API', () => {
  it('cities filters by query', async () => {
    const d = (await (await fetch(app.url + '/api/lab/cities?q=ber')).json()) as { cities: string[] };
    vexpect(d.cities).toEqual(['Berlin', 'Bern', 'Bergen']);
  });
  it('cities ignores the query under the mutant', async () => {
    const d = (await (await fetch(app.url + '/api/lab/cities?q=ber', { headers: { 'x-mutant': 'lab-autocomplete-ignores-query' } })).json()) as { cities: string[] };
    vexpect(d.cities).toEqual(['Amsterdam', 'Berlin', 'Bern', 'Bergen', 'Boston']);
  });
  it('cities-by-country', async () => {
    const d = (await (await fetch(app.url + '/api/lab/cities-by-country?country=india')).json()) as { cities: string[] };
    vexpect(d.cities).toContain('Chennai');
    vexpect((await fetch(app.url + '/api/lab/cities-by-country?country=nowhere')).status).toBe(404);
  });
  it('report.csv download and empty mutant', async () => {
    const r = await fetch(app.url + '/api/lab/download/report.csv');
    vexpect(r.headers.get('content-disposition')).toContain('report.csv');
    vexpect(await r.text()).toBe('id,name,score\n1,Ada,90\n2,Ben,85\n3,Cy,77\n');
    const m = await fetch(app.url + '/api/lab/download/report.csv', { headers: { 'x-mutant': 'lab-download-empty' } });
    vexpect(await m.text()).toBe('');
  });
});

describe('dropdowns page', () => {
  it('healthy: native, custom, autocomplete and linked dropdowns', async () => {
    const p = await open('/lab-dropdowns.html');
    await p.getByLabel('Favourite fruit').selectOption('banana');
    await shows(tid(p, 'fruit-result'), 'You picked: Banana (value: banana)');
    await pw(p.getByLabel('Size')).toHaveValue('m');
    await p.getByLabel('Size').selectOption({ label: 'Large' });
    await shows(tid(p, 'size-result'), 'Size value: l');
    await p.getByLabel(/Toppings/).selectOption(['cheese', 'onions']);
    await shows(tid(p, 'toppings-result'), 'Toppings: cheese, onions');
    await p.getByLabel('Home town').selectOption({ index: 2 });
    await shows(tid(p, 'hometown-result'), 'springfield-mo');
    await p.getByRole('button', { name: 'Add a new flavour' }).click();
    await shows(tid(p, 'flavour-result'), 'Flavours: 3');

    await p.getByRole('combobox', { name: 'Colour' }).click();
    await p.getByRole('option', { name: 'Green' }).click();
    await shows(tid(p, 'colour-result'), 'Colour: Green (value: green)');

    await p.getByRole('combobox', { name: 'Search for a city' }).fill('ber');
    await shows(tid(p, 'city-count'), '3 suggestions');
    await pw(p.getByRole('listbox', { name: 'City suggestions' }).getByRole('option')).toHaveCount(3);
    await p.getByRole('option', { name: 'Bern' }).click();
    await shows(tid(p, 'city-result'), 'Selected city: Bern');

    await pw(p.getByLabel('Destination')).toBeDisabled();
    await p.getByLabel('Country').selectOption('germany');
    await pw(p.getByLabel('Destination')).toBeEnabled();
    await p.getByLabel('Destination').selectOption({ label: 'Munich' });
    await shows(tid(p, 'cascade-result'), 'Trip to: Munich, Germany');
  });
  it('mutant lab-select-wrong-value', async () => {
    const p = await open('/lab-dropdowns.html', 'lab-select-wrong-value');
    await p.getByLabel('Favourite fruit').selectOption('apple');
    await shows(tid(p, 'fruit-result'), 'Apple (value: banana)');
  });
  it('mutant lab-autocomplete-ignores-query', async () => {
    const p = await open('/lab-dropdowns.html', 'lab-autocomplete-ignores-query');
    await p.getByRole('combobox', { name: 'Search for a city' }).fill('ber');
    await shows(tid(p, 'city-count'), '5 suggestions');
    await pw(p.getByRole('option', { name: 'Amsterdam' })).toBeVisible();
  });
});

describe('dates page', () => {
  it('healthy: native, picker, blackout, range, slots', async () => {
    const p = await open('/lab-dates.html');
    await p.getByLabel('Birth date').fill('2024-02-29');
    await p.getByLabel('Alarm time').fill('07:45');
    await shows(tid(p, 'native-result'), 'date=2024-02-29; month=; time=07:45');

    const cal = p.getByRole('group', { name: 'Date picker' });
    await shows(tid(p, 'cal-single-title'), 'February 2024');
    await shows(tid(p, 'days-in-month'), 'Days in February 2024: 29');
    await pw(cal.getByRole('button', { name: '14 February 2024' })).toBeDisabled();
    await cal.getByRole('button', { name: '29 February 2024' }).click();
    await shows(tid(p, 'picked-date'), 'Selected date: 2024-02-29');
    await shows(tid(p, 'picked-long'), 'Thursday, 29 February 2024');

    await cal.getByLabel('Year').selectOption('2025');
    await cal.getByLabel('Month').selectOption('November');
    await cal.getByRole('button', { name: 'Next month' }).click();
    await shows(tid(p, 'cal-single-title'), 'December 2025');
    await pw(cal.getByRole('button', { name: '25 December 2025' })).toBeDisabled();
    await shows(tid(p, 'days-in-month'), 'Days in December 2025: 31');
    await cal.getByRole('button', { name: '31 December 2025' }).click();
    await shows(tid(p, 'picked-date'), 'Selected date: 2025-12-31');

    await p.getByLabel('09:30').check();
    await shows(tid(p, 'slot-result'), 'Slot: 09:30');
    await shows(tid(p, 'booking-result'), 'Booking: 2025-12-31 at 09:30');
    await pw(p.getByLabel('10:00 (taken)')).toBeDisabled();

    const range = p.getByRole('group', { name: 'Range picker' });
    await range.getByRole('button', { name: '10 March 2024' }).click();
    await shows(tid(p, 'range-result'), 'Start: 2024-03-10');
    await range.getByRole('button', { name: '14 March 2024' }).click();
    await shows(tid(p, 'range-result'), 'Range: 2024-03-10 to 2024-03-14 (5 days)');
    await p.getByRole('button', { name: 'Clear range' }).click();
    await shows(tid(p, 'range-result'), 'Range: none');
  });
  it('mutant lab-date-off-by-one', async () => {
    const p = await open('/lab-dates.html', 'lab-date-off-by-one');
    await p.getByRole('group', { name: 'Date picker' }).getByRole('button', { name: '29 February 2024' }).click();
    await shows(tid(p, 'picked-date'), 'Selected date: 2024-02-28');
  });
  it('mutant lab-date-blackout-selectable', async () => {
    const p = await open('/lab-dates.html', 'lab-date-blackout-selectable');
    const day = p.getByRole('group', { name: 'Date picker' }).getByRole('button', { name: '14 February 2024' });
    await pw(day).toBeEnabled();
    await day.click();
    await shows(tid(p, 'picked-date'), 'Selected date: 2024-02-14');
  });
});

describe('frames page', () => {
  const childReady = (p: Page, title: string) => p.frameLocator(`iframe[title="${title}"]`).locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  it('healthy: main vs child, form, nested, late, same-looking buttons', async () => {
    const p = await open('/lab-frames.html');
    await p.getByRole('button', { name: 'Main page button' }).click();
    await shows(tid(p, 'main-result'), 'Main button clicked');

    await childReady(p, 'Profile frame');
    const profile = p.frameLocator('iframe[title="Profile frame"]');
    await pw(profile.getByRole('heading', { name: 'Profile frame page' })).toBeVisible();
    await profile.getByLabel('Nickname').fill('Sam');
    await profile.getByRole('button', { name: 'Save nickname' }).click();
    await shows(profile.getByTestId('save-result'), 'Saved nickname: Sam');
    vexpect(p.frames().length).toBeGreaterThan(3);

    await childReady(p, 'Outer frame');
    const inner = p.frameLocator('iframe[title="Outer frame"]').frameLocator('iframe[title="Inner frame"]');
    await inner.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });
    await inner.getByRole('button', { name: 'Reveal secret' }).click();
    await shows(inner.getByTestId('secret-result'), 'Secret code: 4242');

    await p.locator('iframe[title="Late frame"]').waitFor({ state: 'attached' });
    const late = p.frameLocator('iframe[title="Late frame"]');
    await late.getByRole('button', { name: 'Say hello' }).click();
    await shows(late.getByTestId('hello-result'), 'Hello from the late frame');

    await childReady(p, 'Frame A');
    await childReady(p, 'Frame B');
    await p.frameLocator('iframe[title="Frame B"]').getByRole('button', { name: 'Send' }).click();
    await shows(tid(p, 'message-log'), 'sent from frame B');
    await shows(p.frameLocator('iframe[title="Frame B"]').getByTestId('send-result'), 'Sent from frame B');
    await pw(p.frameLocator('iframe[title="Frame A"]').getByTestId('send-result')).toHaveText('');
  });
  it('mutant lab-frame-save-never-confirms', async () => {
    const p = await open('/lab-frames.html', 'lab-frame-save-never-confirms');
    await childReady(p, 'Profile frame');
    const profile = p.frameLocator('iframe[title="Profile frame"]');
    await profile.getByLabel('Nickname').fill('Sam');
    await profile.getByRole('button', { name: 'Save nickname' }).click();
    await p.waitForTimeout(500);
    await pw(profile.getByTestId('save-result')).toHaveText('');
  });
  it('mutant lab-frame-nested-wrong-secret', async () => {
    const p = await open('/lab-frames.html', 'lab-frame-nested-wrong-secret');
    await childReady(p, 'Outer frame');
    const inner = p.frameLocator('iframe[title="Outer frame"]').frameLocator('iframe[title="Inner frame"]');
    await inner.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });
    await inner.getByRole('button', { name: 'Reveal secret' }).click();
    await shows(inner.getByTestId('secret-result'), 'Secret code: 0000');
  });
});

describe('dialogs page', () => {
  it('healthy: alert, confirm, prompt, modal, native dialog, popups', async () => {
    const p = await open('/lab-dialogs.html');
    const messages: string[] = [];
    p.on('dialog', (d) => {
      messages.push(`${d.type()}:${d.message()}`);
      if (d.type() === 'confirm') void d.dismiss();
      else if (d.type() === 'prompt') void d.accept('Ada');
      else void d.accept();
    });
    await p.getByRole('button', { name: 'Show alert' }).click();
    await shows(tid(p, 'dialog-result'), 'Alert closed');
    await p.getByRole('button', { name: 'Delete report.txt' }).click();
    await shows(tid(p, 'dialog-result'), 'Delete cancelled');
    await shows(tid(p, 'file-state'), 'report.txt exists');
    await p.getByRole('button', { name: 'Ask my name' }).click();
    await shows(tid(p, 'dialog-result'), 'Hello, Ada');
    vexpect(messages).toEqual(['alert:Hello from the alert', 'confirm:Delete report.txt?', 'prompt:What is your name?']);

    p.removeAllListeners('dialog');
    p.once('dialog', (d) => void d.accept());
    await p.getByRole('button', { name: 'Delete report.txt' }).click();
    await shows(tid(p, 'file-state'), 'report.txt deleted');

    // Page modal
    await p.getByRole('button', { name: 'Open settings modal' }).click();
    const modal = p.getByRole('dialog', { name: 'Settings' });
    await pw(modal).toBeVisible();
    await pw(tid(p, 'overlay')).toBeVisible();
    await modal.getByRole('button', { name: 'Save settings' }).click();
    await pw(modal.getByRole('alert')).toHaveText('Email is required');
    await modal.getByLabel('Email for updates').fill('nope');
    await modal.getByRole('button', { name: 'Save settings' }).click();
    await pw(modal.getByRole('alert')).toHaveText('Enter a valid email address');
    await modal.getByLabel('Email for updates').fill('sam@example.test');
    await modal.getByRole('button', { name: 'Save settings' }).click();
    await pw(modal).toBeHidden();
    await shows(tid(p, 'modal-result'), 'Settings saved for: sam@example.test');
    await p.getByRole('button', { name: 'Open settings modal' }).click();
    await p.getByRole('button', { name: 'Cancel' }).click();
    await pw(modal).toBeHidden();

    // Native dialog
    await p.getByRole('button', { name: 'Open help dialog' }).click();
    await pw(p.getByRole('dialog', { name: 'Help' })).toBeVisible();
    await p.getByRole('button', { name: 'Close' }).click();
    await shows(tid(p, 'native-result'), 'Help dialog closed');

    // Popup window and new tab
    const [popup] = await Promise.all([p.waitForEvent('popup'), p.getByRole('button', { name: 'Open popup window' }).click()]);
    await popup.waitForLoadState();
    await pw(popup).toHaveTitle('Popup page');
    await pw(popup.getByRole('heading', { name: 'Popup page' })).toBeVisible();
    await shows(popup.getByTestId('popup-source'), 'Opened from: button');
    const [tab] = await Promise.all([p.context().waitForEvent('page'), p.getByRole('link', { name: 'Open in new tab' }).click()]);
    await tab.waitForLoadState();
    await shows(tab.getByTestId('popup-source'), 'Opened from: link');
    await pw(p).toHaveTitle('Dialogs lab');
    vexpect(p.context().pages().length).toBe(3);
  });
  it('mutant lab-confirm-cancel-still-deletes', async () => {
    const p = await open('/lab-dialogs.html', 'lab-confirm-cancel-still-deletes');
    p.on('dialog', (d) => void d.dismiss());
    await p.getByRole('button', { name: 'Delete report.txt' }).click();
    await shows(tid(p, 'dialog-result'), 'Deleted report.txt');
  });
  it('mutant lab-modal-empty-email-saves', async () => {
    const p = await open('/lab-dialogs.html', 'lab-modal-empty-email-saves');
    await p.getByRole('button', { name: 'Open settings modal' }).click();
    await p.getByRole('button', { name: 'Save settings' }).click();
    await shows(tid(p, 'modal-result'), 'Settings saved for:');
  });
});

describe('forms page', () => {
  async function fillValid(p: Page) {
    await p.getByLabel('Full name').fill('Sam Test');
    await p.getByLabel('Email address').fill('sam@example.test');
    await p.getByLabel('Password').fill('longenough1');
  }
  it('healthy: validation and result summary', async () => {
    const p = await open('/lab-forms.html');
    await p.getByRole('button', { name: 'Submit form' }).click();
    await pw(p.locator('#err-name')).toHaveText('Full name is required');
    await pw(p.locator('#err-email')).toHaveText('Email is required');
    await pw(p.locator('#err-password')).toHaveText('Password is required');
    await shows(tid(p, 'form-result'), 'Form has errors');

    await p.getByLabel('Email address').fill('abc');
    await p.getByLabel('Password').fill('short');
    await p.getByLabel('Age (optional)').fill('200');
    await p.getByRole('button', { name: 'Submit form' }).click();
    await pw(p.locator('#err-email')).toHaveText('Enter a valid email address');
    await pw(p.locator('#err-password')).toHaveText('Password must be at least 8 characters');
    await pw(p.locator('#err-age')).toHaveText('Age must be between 0 and 120');

    await fillValid(p);
    await p.getByLabel('Age (optional)').fill('30');
    await p.getByLabel('Phone (optional)').fill('555-0100');
    await p.getByPlaceholder('For example: Sam').fill('Sammy');
    await p.getByRole('searchbox', { name: 'Search help topics' }).fill('playwright');
    await p.getByLabel('Message').fill('Hello there');
    await p.getByLabel('Music').check();
    await p.getByLabel('Coding').check();
    await p.getByLabel('Phone', { exact: true }).check();
    await p.getByRole('switch', { name: 'Email notifications' }).click();
    await pw(p.getByRole('switch', { name: 'Email notifications' })).toBeChecked();
    await p.getByLabel(/Volume/).fill('8');
    await shows(tid(p, 'volume-out'), '8');
    await p.getByLabel('Start date').fill('2024-02-29');
    await p.getByLabel('Start time').fill('09:15');
    await p.getByLabel('Favourite colour').fill('#ff0000');
    await p.getByRole('textbox', { name: 'Short bio' }).fill('I like tests');
    await pw(p.getByLabel('Account ID (cannot change)')).toBeDisabled();
    await pw(p.getByLabel('Username (read only)')).not.toBeEditable();
    await p.getByRole('button', { name: 'Submit form' }).click();
    const r = tid(p, 'form-result');
    await shows(r, 'Form submitted');
    for (const line of [
      'Full name: Sam Test', 'Email: sam@example.test', 'Age: 30', 'Phone: 555-0100', 'Nickname: Sammy', 'Search: playwright',
      'Message: Hello there', 'Interests: music, coding', 'Contact: phone', 'Notifications: on', 'Volume: 8',
      'Start date: 2024-02-29', 'Start time: 09:15', 'Colour: #ff0000', 'Bio: I like tests',
    ]) await shows(r, line);
    await pw(p.locator('#err-name')).toHaveText('');

    await p.getByRole('button', { name: 'Reset form' }).click();
    await shows(r, 'Nothing submitted yet');
    await pw(p.getByLabel('Full name')).toHaveValue('');
    await pw(p.getByLabel('Music')).not.toBeChecked();
    await pw(p.getByRole('switch', { name: 'Email notifications' })).not.toBeChecked();
    await pw(p.getByRole('textbox', { name: 'Short bio' })).toHaveText('');
  });
  it('mutant lab-form-required-not-enforced', async () => {
    const p = await open('/lab-forms.html', 'lab-form-required-not-enforced');
    await p.getByLabel('Email address').fill('sam@example.test');
    await p.getByLabel('Password').fill('longenough1');
    await p.getByRole('button', { name: 'Submit form' }).click();
    await shows(tid(p, 'form-result'), 'Form submitted');
    await pw(p.locator('#err-name')).toHaveText('');
  });
  it('mutant lab-form-checkbox-last-dropped', async () => {
    const p = await open('/lab-forms.html', 'lab-form-checkbox-last-dropped');
    await fillValid(p);
    await p.getByLabel('Music').check();
    await p.getByLabel('Coding').check();
    await p.getByRole('button', { name: 'Submit form' }).click();
    await shows(tid(p, 'form-result'), 'Interests: music');
    await pw(tid(p, 'form-result')).not.toContainText('coding');
  });
});

describe('files page', () => {
  const buf = (name: string, size: number, mimeType = 'text/plain') => ({ name, mimeType, buffer: Buffer.alloc(size, 'a') });
  it('healthy: upload validation, downloads, drop zone', async () => {
    const p = await open('/lab-files.html');
    await p.getByLabel('Choose one file').setInputFiles(buf('notes.txt', 100));
    await shows(tid(p, 'single-list'), 'notes.txt (100 bytes)');
    await p.getByLabel('Choose one file').setInputFiles(buf('too-big.txt', 20 * 1024 + 1));
    await shows(tid(p, 'single-error'), 'too-big.txt: file is too large. The limit is 20 KB.');
    await pw(tid(p, 'single-list').locator('li')).toHaveCount(0);

    await p.getByLabel('Choose several files').setInputFiles([buf('a.csv', 10), buf('b.png', 20, 'image/png'), buf('virus.exe', 30)]);
    await pw(tid(p, 'multi-list').locator('li')).toHaveText(['a.csv (10 bytes)', 'b.png (20 bytes)']);
    await shows(tid(p, 'multi-error'), 'virus.exe: file type not allowed');
    await p.getByLabel('Choose several files').setInputFiles(buf('edge.txt', 20 * 1024));
    await shows(tid(p, 'multi-list'), 'edge.txt (20480 bytes)');

    const [d1] = await Promise.all([p.waitForEvent('download'), p.getByRole('link', { name: 'Download report (CSV)' }).click()]);
    vexpect(d1.suggestedFilename()).toBe('report.csv');
    const path1 = await d1.path();
    vexpect(readFileSync(path1, 'utf8')).toBe('id,name,score\n1,Ada,90\n2,Ben,85\n3,Cy,77\n');
    await shows(tid(p, 'download-result'), 'Download started: report.csv');
    const [d2] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Create and download notes' }).click()]);
    vexpect(d2.suggestedFilename()).toBe('notes.txt');
    vexpect(readFileSync(await d2.path(), 'utf8')).toBe('Notes from the practice app\nLine two\n');

    const dt = await p.evaluateHandle(() => {
      const t = new DataTransfer();
      t.items.add(new File(['x'], 'dropped.txt', { type: 'text/plain' }));
      t.items.add(new File(['y'], 'second.csv', { type: 'text/csv' }));
      return t;
    });
    await tid(p, 'drop-zone').dispatchEvent('drop', { dataTransfer: dt });
    await shows(tid(p, 'drop-result'), 'Dropped: dropped.txt, second.csv');
  });
  it('mutant lab-upload-accepts-exe', async () => {
    const p = await open('/lab-files.html', 'lab-upload-accepts-exe');
    await p.getByLabel('Choose several files').setInputFiles(buf('virus.exe', 30));
    await shows(tid(p, 'multi-list'), 'virus.exe (30 bytes)');
    await pw(tid(p, 'multi-error')).toHaveText('');
  });
  it('mutant lab-download-empty', async () => {
    const p = await open('/lab-files.html', 'lab-download-empty');
    const [d] = await Promise.all([p.waitForEvent('download'), p.getByRole('link', { name: 'Download report (CSV)' }).click()]);
    vexpect(readFileSync(await d.path(), 'utf8')).toBe('');
  });
});
