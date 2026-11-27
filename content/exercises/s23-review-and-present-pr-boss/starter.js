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

// 👉 YOUR TURN: write the review and the trade-off.
export const answer = {
  review: {
    comments: [
      // example shape: { changeId: 'C1', kind: 'suggestion', problem: 'A fixed pause makes the test slow.', suggestion: 'Wait for the Pay button to be ready.' }
    ],
    decision: '',
    mustFix: [],
  },
  tradeoff: { choice: '', benefit: '', cost: '', whenNotToUse: '' },
};
