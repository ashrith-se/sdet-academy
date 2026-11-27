import { test, expect } from '@playwright/test';

test('nested frames and a frame that arrives late', async ({ page }) => {
  await page.goto('/lab-frames.html');
  await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });

  // Part 1: the frame inside a frame.
  // 👉 YOUR TURN: write the steps from the instructions.
  // (write the steps here)

  // Part 2: the late frame (done for you). The locator waits for the iframe to appear.
  const late = page.frameLocator('iframe[title="Late frame"]');
  await late.getByRole('button', { name: 'Say hello' }).click();
  await expect(late.getByTestId('hello-result')).toHaveText('Hello from the late frame');
  await expect(page.getByTestId('late-note')).toHaveText('The late frame has arrived.');
});
