import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ageTests } from './ageTests.js';

function price(age, o = {}) {
  const childMax = o.childMax ?? 12, seniorMin = o.seniorMin ?? 65, min = o.min ?? 0, max = o.max ?? 120;
  if (!Number.isInteger(age) || age < min || age > max) return 'invalid';
  if (age <= childMax) return 'child';
  if (age >= seniorMin) return 'senior';
  return 'adult';
}
const reference = (a) => price(a);
const bugs = {
  'age 13 is charged the child price (childMax 13)': (a) => price(a, { childMax: 13 }),
  'age 12 is charged the adult price (childMax 11)': (a) => price(a, { childMax: 11 }),
  'age 65 is charged the adult price (seniorMin 66)': (a) => price(a, { seniorMin: 66 }),
  'age 64 is charged the senior price (seniorMin 64)': (a) => price(a, { seniorMin: 64 }),
  'age 121 is accepted (max 121)': (a) => price(a, { max: 121 }),
  'age 120 is rejected (max 119)': (a) => price(a, { max: 119 }),
  'age -1 is accepted (min -1)': (a) => price(a, { min: -1 }),
  'age 0 is rejected (min 1)': (a) => price(a, { min: 1 }),
};

test('returns a list of at most 10 whole ages', () => {
  const list = ageTests();
  assert.ok(Array.isArray(list) && list.every(Number.isInteger), 'ageTests() must return an array of whole numbers.');
  assert.ok(list.length <= 10, 'Keep the list focused: at most 10 ages (you gave ' + list.length + ').');
});

for (const [name, buggy] of Object.entries(bugs)) {
  test('catches: ' + name, () => {
    const caught = ageTests().some((a) => buggy(a) !== reference(a));
    assert.ok(caught, 'Bug escaped: "' + name + '". The rule changes at that edge. Is there an age in your list on EACH side of it?');
  });
}
