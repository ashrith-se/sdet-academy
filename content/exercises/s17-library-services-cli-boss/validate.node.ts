import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkPage, main } from './pagecheck.ts';

const BASE = process.env.PRACTICE_URL ?? '';

test('checkPage knows a good page and a missing page', async () => {
  const good = await checkPage(BASE, '/report.html');
  const missing = await checkPage(BASE, '/no-such-page.html');
  assert.equal(good.ok, true, 'The report page works, so ok should be true.');
  assert.equal(good.title, 'Sales report', 'The title of the report page is "Sales report".');
  assert.equal(missing.ok, false, 'A missing page answers with 404, so ok should be false.');
});
test('the exit code is 0 when every page is fine', async () => {
  assert.equal(await main(BASE, ['/report.html']), 0, 'All pages work, so the exit code should be 0.');
});
test('the exit code is 1 when a page fails', async () => {
  assert.equal(await main(BASE, ['/no-such-page.html']), 1, 'One page is missing, so the exit code should be 1. A build server reads this number to know that something failed.');
});
