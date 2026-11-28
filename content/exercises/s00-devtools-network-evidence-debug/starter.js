// Evidence for the page that says "Please log in".
//
// Network tab:
//   Name          Method  Status  Type        Time
//   shop.html     GET     200     document    41 ms
//   style.css     GET     200     stylesheet  12 ms
//   api/products  GET     200     fetch       95 ms
//   api/cart      POST    401     fetch       30 ms   (red row)   Response: {"error":"Please log in"}
//   favicon.ico   GET     404     other        5 ms   (red row)   only the small tab icon
//
// Application tab, Cookies:
//   Name    Value   HttpOnly
//   theme   dark    no
//   (there is no cookie called "session")
export const report = {
  // 👉 YOUR TURN: your teammate looked at the wrong red row. Fix the next two lines.
  failedRequest: 'favicon.ico',
  status: 404,
  // This one is already right.
  missingCookie: 'session',
};
