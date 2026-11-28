const response = await fetch(new URL('/shop.html', process.env.PRACTICE_URL));
const html = await response.text();
console.log(html);

export const answers = {
  columnCount: 4,
  categoryOptionCount: 5,
  searchTestId: 'search-input',
  navLabel: 'Pagination',
  cartHeadingId: 'cart-heading',
  productRowsInFirstHtml: 0,
};
