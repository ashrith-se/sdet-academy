import { test, expect } from '@playwright/test';

test('the slider follows the mouse and a card moves to Done', async ({ page }) => {
  await page.goto('/lab-rich-drag.html');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');

  // Part 1: the Volume slider. The knob is low on the page, so scroll to it first.
  const slider = page.getByRole('slider', { name: 'Volume' });
  await slider.scrollIntoViewIfNeeded();
  await expect(slider).toHaveAttribute('aria-valuenow', '50');
  const box = await slider.boundingBox();
  if (!box) throw new Error('The slider has no position on the page.');
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  // 👉 YOUR TURN (boss): write 3 lines here.
  //   1. Press the mouse button down.
  //   2. Move the mouse 60 pixels to the right, in 5 steps.
  //   3. Release the mouse button.
  await expect(slider).toHaveAttribute('aria-valuenow', '70');
  await expect(page.getByTestId('volume-text')).toHaveText('Volume: 70');

  // Part 2: the board. dragTo works here.
  await expect(page.getByRole('heading', { name: 'To do (2)' })).toBeVisible();
  await page.getByText('Write login test').dragTo(page.getByRole('region', { name: 'Done' }));
  await expect(page.getByTestId('kanban-status')).toHaveText('Moved "Write login test" to Done.');
  await expect(page.getByRole('heading', { name: 'Done (2)' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'To do (1)' })).toBeVisible();
});
