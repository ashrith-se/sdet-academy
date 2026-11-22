import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countByClass } from './walker.js';

const el = (tag, classes = [], children = [], shadow = null) => ({ tag, classes, children, shadow });

test('ordinary children are still counted', () => {
  const page = el('main', [], [el('button', ['save']), el('div', [], [el('button', ['save'])])]);
  assert.equal(countByClass(page, 'save'), 2, 'Normal (light DOM) elements at any depth must still be counted.');
});
test('open shadow roots are searched', () => {
  const card = el('user-card', [], [], { mode: 'open', children: [el('button', ['follow'])] });
  const page = el('main', [], [card, el('button', ['follow'])]);
  assert.equal(countByClass(page, 'follow'), 2, 'One button is in the page, one inside the OPEN shadow root of user-card: the walker must go into node.shadow.children.');
});
test('nested open shadow roots are searched', () => {
  const inner = el('x-card', [], [], { mode: 'open', children: [el('button', ['save'])] });
  const outer = el('x-panel', [], [], { mode: 'open', children: [inner] });
  assert.equal(countByClass(el('body', [], [outer]), 'save'), 1, 'Shadow roots can nest. Recurse through them with the same function.');
});
test('closed shadow roots are NOT searched', () => {
  const secret = el('x-secret', [], [], { mode: 'closed', children: [el('button', ['hidden-btn'])] });
  assert.equal(countByClass(el('body', [], [secret]), 'hidden-btn'), 0, 'A closed shadow root is invisible to tools: do not count what is inside it.');
});
