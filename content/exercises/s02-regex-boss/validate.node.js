import { test } from 'node:test';
import assert from 'node:assert/strict';
import { redact } from './redact.js';

test('emails are replaced', () => {
  assert.equal(redact('user a.b+c@example.test logged in'), 'user [email] logged in', 'The email address should become [email].');
  assert.equal(redact('a@x.io and b_c@y-z.org.uk'), '[email] and [email]', 'Every email in the text must be replaced (use the g flag).');
});
test('bearer tokens are hidden but the word stays', () => {
  assert.equal(redact('Authorization: Bearer abc.DEF-123_x'), 'Authorization: Bearer [redacted]', 'The token should become [redacted], keeping the word "Bearer".');
  assert.equal(redact('header: bearer tok123'), 'header: bearer [redacted]', 'Matching is case-insensitive and keeps the original spelling.');
});
test('card numbers keep only the last four digits', () => {
  assert.equal(redact('card 4111111111111111 paid'), 'card **** **** **** 1111 paid', 'A contiguous 16-digit number should be masked.');
  assert.equal(redact('card 4111 2222 3333 4444'), 'card **** **** **** 4444', 'Groups separated by spaces are masked too.');
  assert.equal(redact('card 4111-2222-3333-5555.'), 'card **** **** **** 5555.', 'Groups separated by dashes are masked too, and the trailing dot stays.');
});
test('ordinary numbers and text stay untouched', () => {
  const safe = 'Order ORD-12345 cost $1234.56 in 2024, code 123456, id 12345678901234567, call 555.123.4567';
  assert.equal(redact(safe), safe, 'Only 16-digit card numbers are masked. 6 digits, 17 digits and prices are ordinary numbers.');
  assert.equal(redact('4111 2222 3333 444'), '4111 2222 3333 444', 'Only 15 digits: not a card number.');
});
test('mixed text and repeatability', () => {
  const line = 'bob@x.test used Bearer abc123 with card 5500 0000 0000 0004';
  const expected = '[email] used Bearer [redacted] with card **** **** **** 0004';
  assert.equal(redact(line), expected, 'All three secrets in one line should be hidden.');
  assert.equal(redact(line), expected, 'The same input must give the same result on every call (watch out for shared g-flag regexes).');
});
test('non-strings give an empty string', () => {
  assert.equal(redact(undefined), '', 'undefined gives "".');
  assert.equal(redact(42), '', 'A number gives "".');
  assert.equal(redact(''), '', 'Empty text stays empty.');
});
