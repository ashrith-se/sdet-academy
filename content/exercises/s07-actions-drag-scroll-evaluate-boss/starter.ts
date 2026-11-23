import type { Page } from '@playwright/test';
export async function moveAndScroll(page: Page) {
  const card = page.getByText('Task A');
  const zone = page.getByTestId('zone');
  const footer = page.getByText('Page footer');

  // 👉 YOUR TURN: three lines.
  // 1) Drag the card onto the zone.
  // 2) Make the window 800 wide and 400 high.
  // 3) Scroll the footer into view.
}
