import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { readTitle } from './readtitle.ts';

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

test('the script returns the title of the report page', async () => {
  const title = await readTitle(BASE);
  assert.equal(title, 'Sales report', 'Expected the title "Sales report" (the page /report.html) but got "' + title + '". Check the path you give to page.goto.');
});
test('the script closes the browser it started', () => {
  assert.ok(launched.length >= 1, 'The script should start a browser with chromium.launch().');
  assert.ok(launched.every((b) => !b.isConnected()), 'A browser is still open after the script ended. Always close it, for example in a finally block.');
});
