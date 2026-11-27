import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countBrokenElements, summary } from './report.ts';

const rule = (id: string, n: number) => ({
  id, impact: 'serious' as const, help: 'sample',
  nodes: Array.from({ length: n }, (_: unknown, i: number) => ({ target: [`#n${i}`] })),
});

test('one rule with three broken elements counts as three', () => {
  const result = { violations: [rule('label', 3)], passes: [], incomplete: [] };
  assert.equal(countBrokenElements(result), 3, 'One rule can break many elements. Count the elements (nodes), not the rules.');
});
test('elements are added up across rules', () => {
  const result = { violations: [rule('label', 2), rule('image-alt', 1), rule('color-contrast', 4)], passes: [], incomplete: [] };
  assert.equal(countBrokenElements(result), 7, "Expected 2 + 1 + 4 = 7 broken elements. Add the length of each rule's nodes list.");
});
test('no violations means zero', () => {
  const result = { violations: [], passes: [rule('document-title', 1)], incomplete: [] };
  assert.equal(countBrokenElements(result), 0, 'Passed checks are not problems. With no violations the answer is 0.');
});
test('the summary line uses the element count', () => {
  const result = { violations: [rule('label', 2), rule('image-alt', 1)], passes: [], incomplete: [] };
  assert.equal(summary(result), '3 broken elements in 2 rules', 'The summary should say 3 broken elements in 2 rules.');
});
