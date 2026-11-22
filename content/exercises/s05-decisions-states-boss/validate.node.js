import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cases } from './ticketStates.js';

const LEGAL = { 'open:start': 'in-progress', 'in-progress:resolve': 'resolved', 'resolved:close': 'closed', 'resolved:reopen': 'in-progress' };
const machine = (extra = {}, drop = []) => (from, event) => {
  const k = from + ':' + event;
  if (drop.includes(k)) return 'rejected';
  return extra[k] ?? LEGAL[k] ?? 'rejected';
};
const reference = machine();
const bugs = {
  'a ticket can skip straight from open to resolved': machine({ 'open:resolve': 'resolved' }),
  'a ticket can be closed straight from in-progress': machine({ 'in-progress:close': 'closed' }),
  'a closed ticket can be reopened': machine({ 'closed:reopen': 'in-progress' }),
  'reopening a resolved ticket sends it back to open instead of in-progress': machine({ 'resolved:reopen': 'open' }),
  'a resolved ticket can never be closed': machine({}, ['resolved:close']),
  'a closed ticket can be started again': machine({ 'closed:start': 'in-progress' }),
};
const STATES = ['open', 'in-progress', 'resolved', 'closed'];
const EVENTS = ['start', 'resolve', 'close', 'reopen'];

test('cases are well-formed and few (at most 12)', () => {
  const list = cases();
  assert.ok(Array.isArray(list) && list.length >= 4, 'cases() must return an array of at least the four legal moves.');
  assert.ok(list.length <= 12, 'Choose, do not enumerate everything: at most 12 cases (you gave ' + list.length + ').');
  for (const c of list) {
    assert.ok(STATES.includes(c.from), 'Unknown state "' + c.from + '". States: ' + STATES.join(', '));
    assert.ok(EVENTS.includes(c.event), 'Unknown event "' + c.event + '". Events: ' + EVENTS.join(', '));
  }
});

test('every expectation agrees with the requirement', () => {
  for (const c of cases()) {
    assert.equal(c.expected, reference(c.from, c.event), 'Wrong expectation for ' + c.from + ' + ' + c.event + ': you wrote "' + c.expected + '". Only the four legal moves change state.');
  }
});

test('all four legal transitions are covered', () => {
  const got = new Set(cases().map((c) => c.from + ':' + c.event));
  for (const k of Object.keys(LEGAL)) assert.ok(got.has(k), 'Legal move ' + k + ' is not tested.');
});

for (const [name, buggy] of Object.entries(bugs)) {
  test('your cases catch the bug: ' + name, () => {
    const caught = cases().some((c) => buggy(c.from, c.event) !== reference(c.from, c.event));
    assert.ok(caught, 'This buggy machine survived: "' + name + '". Which (state, event) pair would expose it?');
  });
}
