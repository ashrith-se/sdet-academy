// Already written for you: downloads the real shop page and prints its HTML in the Output panel.
const response = await fetch(new URL('/shop.html', process.env.PRACTICE_URL));
const html = await response.text();
console.log(html);

// Answer six questions about the shop page. Read the printed HTML.
export const answers = {
  // 👉 YOUR TURN: fill in all six answers.
  columnCount: 0,            // how many <th> column headings does the products table have?
  categoryOptionCount: 0,    // how many <option> tags are inside the category <select>?
  searchTestId: '',          // the data-testid value of the search <input>
  navLabel: '',              // the aria-label value of the <nav>
  cartHeadingId: '',         // the id of the <h2> that says Cart
  productRowsInFirstHtml: -1, // how many <tr> rows are inside <tbody id="rows"> in this downloaded HTML?
};
