// find-fields.ts - three locators, one for each new way in this lesson.
// The page looks like this:
//   <input placeholder="Search products">
//   <img alt="Shop logo" src="...">
//   <button title="Close dialog">x</button>
import type { Page, Locator } from '@playwright/test';

// 👉 YOUR TURN: replace each TODO with the exact text from the page above.
export function searchBox(page: Page): Locator {
  return page.getByPlaceholder('TODO');
}

export function logo(page: Page): Locator {
  return page.getByAltText('TODO');
}

export function closeButton(page: Page): Locator {
  return page.getByTitle('TODO');
}
