import { test as base, expect } from '@playwright/test';

let setups = 0; // how many times the setup code ran

const test = base.extend({
  // 👉 YOUR TURN: make this fixture run once per worker.
  // Shape: [async ({}, use) => { ... }, { scope: 'worker' }]
  workerLabel: async ({}, use) => {
    setups += 1;
    await use('label-' + setups);
  },
});

test('the first test sees label-1', async ({ workerLabel }) => {
  expect(workerLabel).toBe('label-1');
});

test('the second test sees the same label, and the setup ran once', async ({ workerLabel }) => {
  expect(workerLabel).toBe('label-1');
  expect(setups).toBe(1);
});
