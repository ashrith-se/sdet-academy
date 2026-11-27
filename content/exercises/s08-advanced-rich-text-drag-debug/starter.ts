import { test, expect } from '@playwright/test';

test('dropping an item on another item puts it in that place', async ({ page }) => {
  await page.goto('/lab-rich-drag.html');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');

  const list = page.getByRole('list', { name: 'Task order' });
  const order = page.getByTestId('order-text');
  await expect(order).toHaveText('Order: Write tests, Run tests, Fix bugs, Ship it');

  // Drag down: the item lands after the target.
  await list.getByRole('listitem').filter({ hasText: 'Write tests' }).dragTo(list.getByRole('listitem').filter({ hasText: 'Run tests' }));
  // 👉 YOUR TURN: this expected text is the START order. Fix it.
  await expect(order).toHaveText('Order: Write tests, Run tests, Fix bugs, Ship it');

  // Drag up: the item lands before the target.
  await list.getByRole('listitem').filter({ hasText: 'Ship it' }).dragTo(list.getByRole('listitem').filter({ hasText: 'Run tests' }));
  await expect(order).toHaveText('Order: Ship it, Run tests, Write tests, Fix bugs');
});
