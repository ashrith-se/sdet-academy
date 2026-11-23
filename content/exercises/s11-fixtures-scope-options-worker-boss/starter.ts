import { test as base, expect } from '@playwright/test';

let setups = 0; // how many times the setup code ran

// 👉 YOUR TURN: make this fixture run once per worker. Two changes:
// 1) Move workerLabel to the second type:  base.extend<{}, { workerLabel: string }>
// 2) Wrap the function: [async ({}, use) => { ... }, { scope: 'worker' }]
const test = base.extend<{ workerLabel: string }>({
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
