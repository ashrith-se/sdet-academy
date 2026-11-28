// hook-order.ts - write down the order in which these events happen.
//
// This is the test file (it is only shown here, it does not run):
//
//   test.beforeAll(...)      -> prints 'beforeAll'
//   test.beforeEach(...)     -> prints 'beforeEach'
//   test.afterEach(...)      -> prints 'afterEach'
//   test.afterAll(...)       -> prints 'afterAll'
//   test('A', ...)           -> prints 'test A'    (passes)
//   test('B', ...)           -> prints 'test B'    (fails at its last line)
//
// 👉 YOUR TURN: replace each TODO with the right event. Use the same words as above.
export const order: string[] = [
  'beforeAll',
  'beforeEach',
  'test A',
  'afterEach',
  'TODO',
  'test B',
  'TODO',
  'TODO',
];
