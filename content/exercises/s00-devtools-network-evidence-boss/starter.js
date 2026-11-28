// Evidence from one visit: login, then shop.
//
// Network tab:
//   Name                Method  Status  Type        Time
//   login.html          GET     200     document     41 ms
//   style.css           GET     200     stylesheet   12 ms
//   login.js            GET     200     script       18 ms
//   api/login           POST    401     fetch       230 ms   Response: {"error":"Wrong email or password"}
//   api/login           POST    200     fetch        95 ms   Response: {"token":"abc123"}
//   api/me              GET     200     fetch        22 ms
//   old-shop.html       GET     301     document      6 ms   Header: Location: shop.html
//   shop.html           GET     200     document     38 ms
//   api/products?q=mug  GET     200     fetch       310 ms
//   favicon.ico         GET     404     other         5 ms
//
// Application tab, Cookies:
//   Name        Value   HttpOnly
//   theme       dark    no
//   session_id  s-1f9   yes
//
// Application tab, Local storage:
//   Key     Value
//   token   abc123
export const answers = {
  // 👉 YOUR TURN: fill in all six answers from the tables above.
  redRowCount: 0,            // how many rows have a status of 400 or more?
  slowestRequest: '',        // the Name of the row with the biggest Time
  redirectsTo: '',           // where the 301 row sends the browser (the Location header)
  tokenIsStoredIn: '',       // 'Cookies' or 'Local storage'
  cookieJavaScriptCanRead: '', // the name of the cookie that is NOT HttpOnly
  wrongPasswordMessage: '',  // the error text in the 401 response
};
