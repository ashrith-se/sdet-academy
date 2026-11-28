import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from './insurance-skip.js';

const base = process.env.PRACTICE_URL;

async function call(method, path, body, token) {
  const res = await fetch(`${base}/api/insurance${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

test('the robot moves the claim through the review and ends approved', async () => {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const r = await run(base);
  assert.deepEqual(r.statuses, [200, 200], `The robot got the statuses [${r.statuses.join(', ')}] but each allowed move answers 200. 409 means the move is not allowed from the current status. Check the order of the steps.`);
  assert.equal(r.finalStatus, 'approved', `The claim ended as ${r.finalStatus}, not approved.`);
});

test('the app refuses to skip the review (so the robot was wrong, not the app)', async () => {
  const adjuster = (await call('POST', '/login', { email: 'adjuster@example.test', password: 'Adjust123!' })).body.token;
  const pat = (await call('POST', '/login', { email: 'pat@example.test', password: 'Policy123!' })).body.token;
  const made = await call('POST', '/claims', { policyId: 'POL-1001', type: 'damage', amountCents: 1000, description: 'A new claim for the skip check' }, pat);
  assert.equal(made.status, 201, 'The hidden test could not create a claim.');
  const skip = await call('PATCH', `/claims/${made.body.id}/status`, { status: 'approved' }, adjuster);
  assert.equal(skip.status, 409, `submitted to approved answered ${skip.status}. A healthy app answers 409 INVALID_TRANSITION.`);
});

test('the robot gives the same answer when it runs on a fresh app', async () => {
  await fetch(`${base}/__reset`, { method: 'POST' });
  const r = await run(base);
  assert.deepEqual(r.statuses, [200, 200], `The robot got [${r.statuses.join(', ')}] on a fresh app.`);
});
