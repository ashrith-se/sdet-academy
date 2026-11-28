// find-fields.ts - three locators, one for each new way in this lesson.
// The page looks like this:
//   <input placeholder="Search products">
//   <img alt="Shop logo" src="...">
//   <button title="Close dialog">x</button>
import type { Page, Locator } from '@playwright/test';

export function searchBox(page: Page): Locator {
  return page.getByPlaceholder('Search products');
}

export function logo(page: Page): Locator {
  return page.getByAltText('Shop logo');
}

export function closeButton(page: Page): Locator {
  return page.getByTitle('Close dialog');
}
