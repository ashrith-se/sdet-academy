// A supplied pull request. Read it. Do not change it.
export const pr = {
  title: 'Add checkout tests and a checkout page object',
  changes: [
    { id: 'C1', file: 'tests/checkout.spec.js', what: 'The test waits with a fixed pause of 5000 milliseconds before it clicks Pay.' },
    { id: 'C2', file: 'tests/helpers/login.js', what: 'The login helper has the password typed in the code as a text value.' },
    { id: 'C3', file: 'tests/search.spec.js', what: 'The test "search: finds product" types a word and clicks Search. It never checks the result.' },
    { id: 'C4', file: 'tests/cart.spec.js', what: 'Five tests repeat the same long selector for the Remove button.' },
    { id: 'C5', file: 'pages/checkout-page.js', what: 'A page object with small methods named fillCard, pay and readOrderNumber. Each has one job.' },
    { id: 'C6', file: 'tests/orders.spec.js', what: 'The test is named "test1" and does not say what it checks.' },
  ],
};

export const answer = {
  review: {
    comments: [
      { changeId: 'C1', kind: 'suggestion', problem: 'A fixed pause makes the test slow and still flaky.', suggestion: 'Wait until the Pay button is enabled.' },
      { changeId: 'C2', kind: 'blocking', problem: 'A password is typed in the code and will stay in the history.', suggestion: 'Read it from an environment variable.' },
      { changeId: 'C3', kind: 'blocking', problem: 'The test never checks a result, so it can never fail.', suggestion: 'Assert that the product list shows the word you typed.' },
      { changeId: 'C4', kind: 'suggestion', problem: 'The same selector is copied into five tests.', suggestion: 'Move it into one locator in a page object.' },
      { changeId: 'C5', kind: 'praise', problem: 'Small methods with one job each are easy to read.', suggestion: 'Keep this style for the other pages.' },
      { changeId: 'C6', kind: 'suggestion', problem: 'The name test1 does not say what is checked.', suggestion: 'Use the area, then what the user does and sees.' },
    ],
    decision: 'request-changes',
    mustFix: ['C2', 'C3'],
  },
  tradeoff: {
    choice: 'Use a page object for the checkout page',
    benefit: 'When the page changes, you fix one file and not every test',
    cost: 'It adds one more layer that the team must learn and keep',
    whenNotToUse: 'A tiny script with one test does not need it',
  },
};
