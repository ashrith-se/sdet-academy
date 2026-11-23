import { test, expect } from '@playwright/test';
import { actionsTour } from './actions-tour.js';

test('the tour leaves the page in the right state', async ({ page }) => {
  await actionsTour(page);
  await expect(page.getByTestId('dbl-count'), 'Two double-clicks should give "Double clicks: 2".').toHaveText('Double clicks: 2');
  await expect(page.getByTestId('ctx-msg'), 'A right-click should show "Right-clicked". A normal click does not. Use click({ button: \'right\' }).').toHaveText('Right-clicked');
  await expect(page.getByTestId('key-msg'), 'The page should say "Sent: I did it". Fill the box, then press Enter.').toHaveText('Sent: I did it');
});
