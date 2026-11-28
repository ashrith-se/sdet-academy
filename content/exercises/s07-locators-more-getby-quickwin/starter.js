// find-fields.js - three locators, one for each new way in this lesson.
// The page looks like this:
//   <input placeholder="Search products">
//   <img alt="Shop logo" src="...">
//   <button title="Close dialog">x</button>

// 👉 YOUR TURN: replace each TODO with the exact text from the page above.
export function searchBox(page) {
  return page.getByPlaceholder('TODO');
}

export function logo(page) {
  return page.getByAltText('TODO');
}

export function closeButton(page) {
  return page.getByTitle('TODO');
}
