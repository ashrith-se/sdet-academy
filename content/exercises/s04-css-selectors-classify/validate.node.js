import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kind } from './classify.js';

const cases = [
  ['#login', 'id', 'A selector starting with # is an ID selector.'],
  ['.btn', 'class', 'A selector starting with . is a class selector.'],
  ['[type="email"]', 'attribute', 'Square brackets mean an attribute selector.'],
  ['button', 'tag', 'A bare word is a tag (type) selector.'],
  ['form input', 'descendant', 'A space between two selectors is the descendant combinator.'],
  ['ul > li', 'child', 'The > combinator means direct child.'],
  ['ul>li', 'child', 'Spaces around > are optional: ul>li is still a child selector.'],
  ['h2 + p', 'adjacent-sibling', 'The + combinator selects the sibling right after.'],
  ['h2 ~ p', 'general-sibling', 'The ~ combinator selects any later sibling.'],
  ['h1, h2', 'group', 'A comma makes a group; check it before spaces, because "h1, h2" contains a space too.'],
];
for (const [sel, want, why] of cases) {
  test(`${sel} is a ${want} selector`, () => {
    assert.equal(kind(sel), want, `kind(${JSON.stringify(sel)}) should be '${want}'. ${why}`);
  });
}
