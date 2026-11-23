import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rowsAfterLoad } from './waiting.ts';

const BASE = process.env.PRACTICE_URL ?? '';

test('a quick report is read quickly, without waiting a fixed second', async () => {
  const b0 = Date.now();
  await (await fetch(BASE + '/api/report?ms=200')).json();
  const baseline = Date.now() - b0;
  const started = Date.now();
  const rows = await rowsAfterLoad(BASE, 200);
  const took = Date.now() - started;
  assert.equal(rows, 3, 'The report has 3 rows.');
  assert.ok(took < baseline + 600, 'The report needs only 200 ms, but your test took ' + took + ' ms. A fixed sleep wastes time. Wait for report.done instead.');
});
test('a slow report is still read correctly', async () => {
  const rows = await rowsAfterLoad(BASE, 1500);
  assert.equal(rows, 3, 'The report needs 1.5 seconds. A fixed sleep of 1 second checks too early. Wait until report.done is true.');
});
