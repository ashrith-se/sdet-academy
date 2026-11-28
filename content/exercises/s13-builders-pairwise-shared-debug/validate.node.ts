import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OrderBuilder } from './order-builder.ts';

test('two builders do not share items', () => {
  const first = new OrderBuilder().withItem('pen').build();
  const second = new OrderBuilder().withItem('book').build();
  assert.deepEqual(first.items, ['pen'], 'The first order must contain only the pen.');
  assert.deepEqual(second.items, ['book'], 'The second order must contain only the book. It also holds the pen, so the builders share one list.');
});

test('a finished order does not change when the builder is used again', () => {
  const builder = new OrderBuilder().withItem('pen');
  const order = builder.build();
  builder.withItem('book');
  assert.deepEqual(order.items, ['pen'], 'build() must return a COPY of the list. The finished order changed after another withItem call.');
});

test('changing a finished order does not change the builder', () => {
  const builder = new OrderBuilder().withItem('pen');
  builder.build().items.push('hacked');
  assert.deepEqual(builder.build().items, ['pen'], 'The builder changed when the finished order changed. Return a copy from build().');
});
