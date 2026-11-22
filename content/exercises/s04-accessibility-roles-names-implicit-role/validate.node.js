import { test } from 'node:test';
import assert from 'node:assert/strict';
import { roleOf } from './roles.js';

const cases = [
  ['a', { href: '/x' }, 'link'], ['a', {}, 'generic'], ['button', {}, 'button'],
  ['input', {}, 'textbox'], ['input', { type: 'email' }, 'textbox'], ['input', { type: 'password' }, 'textbox'], ['input', { type: 'search' }, 'textbox'],
  ['input', { type: 'checkbox' }, 'checkbox'], ['input', { type: 'radio' }, 'radio'], ['input', { type: 'submit' }, 'button'],
  ['select', {}, 'combobox'], ['h1', {}, 'heading'], ['h4', {}, 'heading'],
  ['img', { alt: 'Logo' }, 'img'], ['img', { alt: '' }, 'presentation'],
  ['ul', {}, 'list'], ['ol', {}, 'list'], ['li', {}, 'listitem'], ['nav', {}, 'navigation'], ['main', {}, 'main'], ['table', {}, 'table'],
  ['div', {}, 'generic'], ['span', {}, 'generic'],
  ['div', { role: 'button' }, 'button'], ['a', { role: 'tab', href: '#' }, 'tab'],
];
for (const [tag, attrs, want] of cases) {
  test(`<${tag} ${JSON.stringify(attrs)}> has role ${want}`, () => {
    assert.equal(roleOf(tag, attrs), want, `roleOf('${tag}', ${JSON.stringify(attrs)}) should be '${want}'. An explicit role attribute overrides the native role.`);
  });
}
