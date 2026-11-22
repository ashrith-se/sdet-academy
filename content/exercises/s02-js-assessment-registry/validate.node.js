import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DuplicateTestError, TestRegistry } from './registry.js';

test('DuplicateTestError is a named Error', () => {
  const e = new DuplicateTestError('x');
  assert.ok(e instanceof Error, 'It must extend Error.');
  assert.equal(e.name, 'DuplicateTestError', 'Set this.name to "DuplicateTestError".');
});
test('register is chainable, validates and rejects duplicates', () => {
  const r = new TestRegistry();
  assert.equal(r.register('a', () => 1), r, 'register() should return `this`.');
  assert.throws(() => r.register('a', () => 2), (e) => e instanceof DuplicateTestError && e.message === 'Test already registered: a', 'A duplicate name should throw DuplicateTestError("Test already registered: a").');
  for (const [name, fn] of [['', () => {}], [42, () => {}], ['ok', 'not a function'], ['ok2', undefined]]) {
    assert.throws(() => r.register(name, fn), TypeError, `register(${JSON.stringify(name)}, ${typeof fn}) should throw a TypeError.`);
  }
});
test('names are sorted, fresh arrays, and registries are independent', () => {
  const r = new TestRegistry().register('b', () => {}).register('a', () => {});
  assert.deepEqual(r.names(), ['a', 'b'], 'names() should be sorted alphabetically.');
  r.names().push('hack');
  assert.deepEqual(r.names(), ['a', 'b'], 'names() must return a copy.');
  assert.deepEqual(new TestRegistry().names(), [], 'Another registry must start empty (no shared state).');
});
test('run returns the value (sync or async) and rejects for unknown names', async () => {
  const r = new TestRegistry().register('sync', () => 1).register('async', async () => 2);
  assert.equal(await r.run('sync'), 1, 'A sync test value is returned.');
  assert.equal(await r.run('async'), 2, 'An async test value is awaited and returned.');
  await assert.rejects(r.run('nope'), (e) => e.message === 'Unknown test: nope', 'Unknown names reject with "Unknown test: nope".');
});
test('hooks run in order around the test, even when it fails', async () => {
  const log = [];
  const r = new TestRegistry();
  r.use({ before: (n) => log.push('A before ' + n), after: (n, o) => log.push('A after ' + n + ' ' + o.ok) });
  r.use({ before: async (n) => { await new Promise((res) => setTimeout(res, 5)); log.push('B before ' + n); }, after: (n, o) => log.push('B after ' + n + ' ' + o.ok) });
  r.register('good', async () => { log.push('body good'); return 'v'; });
  r.register('bad', async () => { log.push('body bad'); throw new Error('boom'); });
  await r.run('good');
  assert.deepEqual(log, ['A before good', 'B before good', 'body good', 'A after good true', 'B after good true'], 'Order: all before hooks (awaited, in order), the test, then all after hooks.');
  log.length = 0;
  await assert.rejects(r.run('bad'), /boom/, 'The failing test rejects with ITS OWN error.');
  assert.deepEqual(log, ['A before bad', 'B before bad', 'body bad', 'A after bad false', 'B after bad false'], 'after hooks must still run when the test fails (use finally).');
});
test('after receives the value or the error in the outcome', async () => {
  const outcomes = [];
  const r = new TestRegistry().use({ after: (n, o) => outcomes.push(o) });
  const err = new Error('e');
  r.register('v', () => 7).register('e', () => { throw err; });
  await r.run('v');
  await assert.rejects(r.run('e'));
  assert.deepEqual(outcomes[0], { ok: true, value: 7 }, 'Success outcome: { ok: true, value }.');
  assert.deepEqual(outcomes[1], { ok: false, error: err }, 'Failure outcome: { ok: false, error } with the very same error object.');
});
test('a throwing plugin never changes the test outcome or skips other hooks', async () => {
  const log = [];
  const r = new TestRegistry();
  r.use({ before: () => { throw new Error('hook bug'); }, after: () => { throw new Error('hook bug 2'); } });
  r.use({ before: () => log.push('second before'), after: () => log.push('second after') });
  r.register('ok', () => 'fine').register('fails', () => { throw new Error('real failure'); });
  assert.equal(await r.run('ok'), 'fine', 'A throwing hook must not replace a successful result.');
  await assert.rejects(r.run('fails'), /real failure/, 'A throwing hook must not hide the test failure.');
  assert.deepEqual(log, ['second before', 'second after', 'second before', 'second after'], 'The other plugins must still run their hooks.');
});
test('plugins without hooks are allowed', async () => {
  const r = new TestRegistry().use({}).use({ before() {} }).register('t', () => 'x');
  assert.equal(await r.run('t'), 'x', 'Plugins may define only some of the hooks.');
});
