import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBuilder, buildMany, pluckAll, indexBy, p, many, names, byId } from './builders.ts';
test('createBuilder merges defaults and overrides into a new object', () => {
  const defaults = { id: 0, name: 'Item', price: 1 };
  const build = createBuilder(defaults);
  const a = build({ price: 9 });
  const b = build();
  assert.deepEqual(a, { id: 0, name: 'Item', price: 9 }, 'The override should win.');
  assert.deepEqual(b, defaults, 'Without overrides you get the defaults.');
  assert.notEqual(b, defaults, 'Each call must return a NEW object.');
  a.name = 'Changed';
  assert.equal(build().name, 'Item', 'Changing one built object must not change later ones (do not mutate the defaults).');
});
test('the sample values are built correctly', () => {
  assert.deepEqual(p, { id: 0, name: 'Item', price: 5 }, 'p should be the default product with price 5.');
  assert.deepEqual(many.map((m) => m.id), [0, 1, 2], 'buildMany should vary the id by index.');
  assert.deepEqual(names, ['Item', 'Item', 'Item'], 'pluckAll(many, "name").');
  assert.equal(byId['1'].id, 1, 'indexBy keys are strings of the id.');
});
test('buildMany builds count items', () => {
  const build = createBuilder({ n: 0 });
  assert.deepEqual(buildMany(build, 2, (i) => ({ n: i * 10 })), [{ n: 0 }, { n: 10 }], 'Expected two objects with n = 0 and 10.');
  assert.deepEqual(buildMany(build, 0, () => ({})), [], 'Zero count means an empty array.');
});
test('pluckAll and indexBy work on any shape', () => {
  const items = [{ k: 'a', v: 1 }, { k: 'b', v: 2 }, { k: 'a', v: 3 }];
  assert.deepEqual(pluckAll(items, 'v'), [1, 2, 3], 'All the v values in order.');
  assert.deepEqual(indexBy(items, 'k'), { a: { k: 'a', v: 3 }, b: { k: 'b', v: 2 } }, 'Later items win on duplicate keys.');
});
