import { test } from 'node:test';
import assert from 'node:assert/strict';
import { winner } from './winner.js';

test('one id beats three classes, even when it comes first', () => {
  assert.equal(winner([{ selector: '#save', color: 'red' }, { selector: '.toolbar .actions .btn', color: 'blue' }]), 'red', 'Specificity is compared place by place: ONE id outranks any number of classes. Do not add the numbers up.');
});
test('classes beat tags', () => {
  assert.equal(winner([{ selector: '.note', color: 'green' }, { selector: 'div p span a', color: 'pink' }]), 'green', 'One class beats any number of tags.');
});
test('on an exact tie the later rule wins', () => {
  assert.equal(winner([{ selector: '.a', color: 'one' }, { selector: '.b', color: 'two' }]), 'two', 'Equal specificity: the later rule in the file wins.');
});
test('an earlier stronger rule still wins over a later weaker one', () => {
  assert.equal(winner([{ selector: 'a.link', color: 'strong' }, { selector: 'a', color: 'weak' }]), 'strong', 'a.link is [0,1,1], a is [0,0,1]; the stronger one wins regardless of order.');
});
test('no rules means no winner', () => {
  assert.equal(winner([]), null, 'With no rules return null.');
});
