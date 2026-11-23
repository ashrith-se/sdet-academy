import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { collectBadResponses } from './watcher.ts';

const BASE = process.env.PRACTICE_URL ?? '';
let injected: string | undefined;
const launched: any[] = [];
const realLaunch = chromium.launch.bind(chromium);
(chromium as any).launch = async (...args: any[]) => {
  const browser = await (realLaunch as any)(...args);
  launched.push(browser);
  const newPage = browser.newPage.bind(browser);
  browser.newPage = (options: any = {}) => newPage({ ...options, extraHTTPHeaders: { ...options.extraHTTPHeaders, ...(injected ? { 'x-mutant': injected } : {}) } });
  return browser;
};
after(async () => {
  for (const b of launched) await b.close().catch(() => {});
});

test('a healthy report has no failed responses', async () => {
  injected = undefined;
  assert.deepEqual(await collectBadResponses(BASE), [], 'The healthy report should give an empty list.');
});
test('a broken report server is reported as a 500 response', async () => {
  injected = 'report-api-500';
  const bad = await collectBadResponses(BASE);
  assert.equal(bad.length, 1, 'The report server answers with status 500. Expected one entry but got ' + bad.length + '. Is the listener added before the click?');
  assert.ok(bad[0].startsWith('500 ') && bad[0].includes('/api/report'), 'Expected an entry like "500 .../api/report" but got "' + bad[0] + '".');
});
