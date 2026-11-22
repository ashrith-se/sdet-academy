import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './badge.js';

test('the badge has your name', () => {
  assert.equal(typeof m.badge.name, 'string', 'name must be text, written inside quote marks.');
  assert.notEqual(m.badge.name.trim(), '', 'name is empty. Type your first name or a nickname between the quotes.');
  assert.notEqual(m.badge.name, 'Your name here', 'name still says "Your name here". Replace it with your own name.');
});
test('daysPerWeek is a number from 1 to 7', () => {
  assert.equal(typeof m.badge.daysPerWeek, 'number', 'daysPerWeek should be a plain number such as 3, without quote marks.');
  assert.ok(Number.isInteger(m.badge.daysPerWeek) && m.badge.daysPerWeek >= 1 && m.badge.daysPerWeek <= 7, `daysPerWeek is ${m.badge.daysPerWeek}. Choose a whole number from 1 to 7.`);
});
test('ready is the yes/no value true', () => {
  assert.equal(m.badge.ready, true, 'ready must be exactly true (no quote marks). false means "not yet" and \'true\' in quotes is text.');
});
