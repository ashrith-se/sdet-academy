import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { readHeading } from './readheading.ts';

const BASE = process.env.PRACTICE_URL ?? '';
const launched: any[] = [];
const realLaunch = chromium.launch.bind(chromium);
(chromium as any).launch = async (...args: any[]) => {
  const browser = await (realLaunch as any)(...args);
  launched.push(browser);
  return browser;
};
after(async () => {
  for (const b of launched) await b.close().catch(() => {});
});

test('a good page gives its heading', async () => {
  assert.equal(await readHeading(BASE, '/report.html'), 'Sales report', 'The heading of /report.html is "Sales report".');
});
test('the browser is closed after a good run', () => {
  assert.ok(launched.length >= 1 && launched.every((b) => !b.isConnected()), 'The browser is still open after a good run. Close it in the finally block.');
});
test('the browser is closed even when the page does not exist', async () => {
  const before = launched.length;
  await assert.rejects(() => readHeading(BASE, '/missing-page.html'), /404/, 'A missing page should make the script throw an error that mentions status 404.');
  assert.ok(launched.length > before && launched.every((b) => !b.isConnected()), 'After an error the browser is still open. Put the close inside finally, so it runs on errors too.');
});
