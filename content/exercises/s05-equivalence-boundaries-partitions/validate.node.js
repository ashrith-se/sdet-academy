import { test } from 'node:test';
import assert from 'node:assert/strict';
import { partitions } from './partitions.js';

// The reference rule: null means "invalid order".
function reference(q) {
  if (!Number.isInteger(q) || q < 1 || q > 99) return null;
  if (q >= 50) return 10;
  if (q >= 10) return 5;
  return 0;
}
// Buggy versions of the rule (the "mutants"). Each hides in ONE class.
const bugs = {
  'the 10-49 band gives no discount': (q) => { const r = reference(q); return r === 5 ? 0 : r; },
  'the 50-99 band only gives 5%': (q) => { const r = reference(q); return r === 10 ? 5 : r; },
  'zero and negative quantities are accepted': (q) => (Number.isInteger(q) && q < 1 ? 0 : reference(q)),
  'quantities above 99 get the 10% discount': (q) => (Number.isInteger(q) && q > 99 ? 10 : reference(q)),
  'half items (2.5) are accepted and rounded down': (q) => reference(Math.floor(q)),
};

test('returns a short list of numbers (6 to 8 values: equivalence testing means FEW inputs)', () => {
  const list = partitions();
  assert.ok(Array.isArray(list), 'partitions() must return an array of quantities.');
  assert.ok(list.every((n) => typeof n === 'number'), 'Every entry must be a number.');
  assert.ok(list.length >= 6, 'You need at least one input per class and there are six classes. You gave ' + list.length + '.');
  assert.ok(list.length <= 8, 'Equivalence partitioning is about FEW inputs. You gave ' + list.length + '; keep one per class (max 8).');
});

for (const [name, buggy] of Object.entries(bugs)) {
  test('your inputs catch the bug: ' + name, () => {
    const list = partitions();
    const caught = list.some((q) => buggy(q) !== reference(q));
    assert.ok(caught, 'This bug survived: "' + name + '". None of your inputs behaves differently on the buggy version. That class has no representative in your list.');
  });
}
