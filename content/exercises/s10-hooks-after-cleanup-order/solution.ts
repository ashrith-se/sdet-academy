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
export const order: string[] = [
  'beforeAll',
  'beforeEach',
  'test A',
  'afterEach',
  'beforeEach',
  'test B',
  'afterEach',
  'afterAll',
];
