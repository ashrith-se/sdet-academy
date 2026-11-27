import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeStubRate } from './doubles.js';

const totalWithTax = (price, getRate) => price * (1 + getRate());

test('the stub answers with a tax rate of 0.2', () => {
  const rate = makeStubRate();
  assert.equal(typeof rate, 'function', 'makeStubRate() must return a function, because totalWithTax calls getRate().');
  assert.equal(rate(), 0.2, 'The stub returned ' + rate() + '. It must return 0.2 (20 percent). Change the number after the arrow.');
});

test('a price of 100 gives a total of 120 with the stub', () => {
  const total = totalWithTax(100, makeStubRate());
  assert.equal(Math.round(total * 100) / 100, 120, 'The total was ' + total + '. With a 20 percent rate, 100 becomes 120.');
});
