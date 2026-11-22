import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ValidationError, validateUser } from './validation.js';

test('ValidationError is a proper Error with a name and field', () => {
  const e = new ValidationError('bad', 'email');
  assert.ok(e instanceof Error, 'ValidationError must extend Error.');
  assert.equal(e.name, 'ValidationError', 'Set this.name = "ValidationError" in the constructor.');
  assert.equal(e.field, 'email', 'Store the second constructor argument as this.field.');
  assert.equal(e.message, 'bad', 'Pass the message to super(message).');
});
test('a good user is accepted', () => {
  assert.equal(validateUser({ email: 'a@b.test', age: 30 }), true, 'A valid user should return true.');
  assert.equal(validateUser({ email: 'a@b.test', age: 0 }), true, 'Age 0 is allowed (boundary).');
  assert.equal(validateUser({ email: 'a@b.test', age: 150 }), true, 'Age 150 is allowed (boundary).');
});
test('bad emails throw ValidationError for field email', () => {
  for (const email of [undefined, 42, 'nope']) {
    assert.throws(() => validateUser({ email, age: 30 }), (e) => e instanceof ValidationError && e.field === 'email', `email ${JSON.stringify(email)} should throw a ValidationError with field "email".`);
  }
});
test('bad ages throw ValidationError for field age', () => {
  for (const age of [-1, 151, 3.5, '30', undefined]) {
    assert.throws(() => validateUser({ email: 'a@b.test', age }), (e) => e instanceof ValidationError && e.field === 'age', `age ${JSON.stringify(age)} should throw a ValidationError with field "age".`);
  }
});
