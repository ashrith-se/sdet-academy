// find-fields.js - three locators, one for each new way in this lesson.
// The page looks like this:
//   <input placeholder="Search products">
//   <img alt="Shop logo" src="...">
//   <button title="Close dialog">x</button>

export function searchBox(page) {
  return page.getByPlaceholder('Search products');
}

export function logo(page) {
  return page.getByAltText('Shop logo');
}

export function closeButton(page) {
  return page.getByTitle('Close dialog');
}
