import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './order.js';

test('the delayed B is printed last', () => {
  assert.deepEqual(m.printedOrder, ['A', 'C', 'B'], `You wrote ${JSON.stringify(m.printedOrder)}. setTimeout puts B on the side for later, so Node first prints A and C. B comes last.`);
});
