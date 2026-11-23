import { test, expect } from '@playwright/test';
import { readName } from './read-name.js';

test('the helper returns the typed name', async ({ page }) => {
  const got = await readName(page, 'Ada Tester');
  expect(got, 'The box holds "Ada Tester". getAttribute("value") reads the HTML file, which has no value. Use inputValue().').toBe('Ada Tester');
});

test('it works for another name', async ({ page }) => {
  const got = await readName(page, 'Grace');
  expect(got, 'Expected "Grace". Read the live value of the box with inputValue().').toBe('Grace');
});
