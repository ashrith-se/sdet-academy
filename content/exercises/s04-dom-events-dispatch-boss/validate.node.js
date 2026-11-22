import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dispatch } from './dispatch.js';

function tree(log, options = {}) {
  const mk = (name, parent) => ({ name, parent, listeners: {} });
  const root = mk('root', null);
  const mid = mk('mid', root);
  const leaf = mk('leaf', mid);
  const on = (node, label, capture = false, fn) => {
    (node.listeners.click ??= []).push({ capture, fn: fn ?? ((e) => log.push(`${label}@${e.currentTarget.name}`)) });
  };
  return { root, mid, leaf, on };
}

test('bubbling: target first, then up to the root', () => {
  const log = [];
  const { leaf, mid, root, on } = tree(log);
  on(leaf, 'leaf'); on(mid, 'mid'); on(root, 'root');
  dispatch(leaf, 'click');
  assert.deepEqual(log, ['leaf@leaf', 'mid@mid', 'root@root'], 'Normal listeners fire on the target first, then on each ancestor going up.');
});
test('capture listeners fire first, top-down, before the target', () => {
  const log = [];
  const { leaf, mid, root, on } = tree(log);
  on(root, 'rootCap', true); on(mid, 'midCap', true); on(leaf, 'leaf'); on(mid, 'mid'); on(root, 'root');
  dispatch(leaf, 'click');
  assert.deepEqual(log, ['rootCap@root', 'midCap@mid', 'leaf@leaf', 'mid@mid', 'root@root'], 'Order: capture listeners top-down, the target, then bubbling listeners bottom-up.');
});
test('at the target, capture and normal listeners both run in the order added', () => {
  const log = [];
  const { leaf, on } = tree(log);
  on(leaf, 'first'); on(leaf, 'second', true); on(leaf, 'third');
  dispatch(leaf, 'click');
  assert.deepEqual(log, ['first@leaf', 'second@leaf', 'third@leaf'], 'On the target itself every listener runs, in the order it was added, whatever its capture flag.');
});
test('stopPropagation prevents the event reaching further nodes but other listeners on the same node still run', () => {
  const log = [];
  const { leaf, mid, root, on } = tree(log);
  on(leaf, 'leaf'); on(mid, 'stopper', false, (e) => { log.push('stopper@mid'); e.stopPropagation(); }); on(mid, 'sameNode'); on(root, 'root');
  dispatch(leaf, 'click');
  assert.deepEqual(log, ['leaf@leaf', 'stopper@mid', 'sameNode@mid'], 'After stopPropagation the root must not hear it, but the second listener on mid still runs.');
});
test('stopping in the capture phase means the target never hears the event', () => {
  const log = [];
  const { leaf, root, on } = tree(log);
  on(root, 'cap', true, (e) => { log.push('cap@root'); e.stopPropagation(); }); on(leaf, 'leaf');
  dispatch(leaf, 'click');
  assert.deepEqual(log, ['cap@root'], 'A capture listener that stops propagation prevents the target phase and the bubble phase.');
});
test('event.target stays the clicked node; nodes without listeners are skipped; other event types are ignored', () => {
  const log = [];
  const { leaf, root, on } = tree(log);
  on(root, 'root', false, (e) => log.push(`target=${e.target.name} type=${e.type}`));
  (root.listeners.keydown ??= []).push({ capture: false, fn: () => log.push('WRONG') });
  delete leaf.listeners;
  dispatch(leaf, 'click');
  assert.deepEqual(log, ['target=leaf type=click'], 'event.target is always the node that was dispatched on; only listeners of the dispatched type run; nodes without listeners must not crash.');
});
