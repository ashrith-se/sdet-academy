// run-report.js
// Here is a simplified output of a run:
//
//   Running 3 tests using 1 worker
//
//     ok  1 [chromium] > tests/login.spec.js:4:5 > login works (1.2s)
//     ok  2 [chromium] > tests/shop.spec.js:3:5 > search shows results (1.9s)
//     X   3 [chromium] > tests/cart.spec.js:6:5 > adds an item (5.3s)
//
//     1) [chromium] > tests/cart.spec.js:6:5 > adds an item
//        Error: expect(locator).toHaveText(expected)
//        Expected string: "1"
//        Received string: "2"
//
//     1 failed
//       [chromium] > tests/cart.spec.js:6:5 > adds an item
//     2 passed (9.0s)

export const answers = {
  failedFile: 'TODO', // 👉 YOUR TURN: for example 'tests/xxx.spec.js'
  passedCount: 0, // 👉 YOUR TURN
  exitCode: 0, // 👉 YOUR TURN
};
