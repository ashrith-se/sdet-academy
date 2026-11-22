import { test } from 'node:test';
import assert from 'node:assert/strict';
import { record, fail } from './endings.ts';
test('record adds the line and returns nothing', () => {
  const sink: string[] = [];
  const result = record(sink, 'hi');
  assert.deepEqual(sink, ['hi'], 'The line should be added to the sink array.');
  assert.equal(result, undefined, 'A void function should not return a value.');
});
test('fail always throws the given message', () => {
  assert.throws(() => fail('boom'), { message: 'boom' }, 'fail("boom") should throw an Error whose message is "boom".');
});
