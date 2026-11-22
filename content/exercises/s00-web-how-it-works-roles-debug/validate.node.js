import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './roles.js';

test('HTML is the structure', () => {
  assert.equal(m.jobs.html, 'structure', `HTML says "${m.jobs.html}". HTML builds the structure: headings, buttons and lists, like the walls and rooms of a house.`);
});
test('CSS is the looks', () => {
  assert.equal(m.jobs.css, 'looks', `CSS says "${m.jobs.css}". CSS handles colours and layout, like paint and furniture.`);
});
test('JavaScript is the behaviour', () => {
  assert.equal(m.jobs.javascript, 'behaviour', 'JavaScript is the behaviour, so leave it as it was.');
});
