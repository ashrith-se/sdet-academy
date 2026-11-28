import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from './bank-flaky.js';

const base = process.env.PRACTICE_URL;

test('the robot passes on a fresh bank', async () => {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const r = await run(base);
  assert.equal(r.after, r.before - 5000, `After the transfer the balance must be 5000 cents lower. It went from ${r.before} to ${r.after}. If this fails on a healthy bank, the money did not move.`);
  assert.equal(r.ok, true, `The robot says not ok: it wanted ${r.wanted} but the balance is ${r.after}.`);
});

test('the robot passes again on the second run, with no reset in between', async () => {
  const r = await run(base);
  assert.equal(r.after, r.before - 5000, `After the transfer the balance must be 5000 cents lower. It went from ${r.before} to ${r.after}.`);
  assert.equal(r.ok, true, `The second run failed: the robot wanted ${r.wanted} but the balance is ${r.after}. The robot depends on leftovers from the first run. Compute the wanted value from the balance at the start of THIS run.`);
});

test('the robot passes a third time too', async () => {
  const r = await run(base);
  assert.equal(r.ok, true, `The third run failed: wanted ${r.wanted}, balance ${r.after}.`);
});
