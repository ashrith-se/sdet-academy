import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeConfig } from './describe-config.ts';

const config = { baseUrl: 'http://127.0.0.1:4320', user: 'user@example.test', password: 'Sup3r-Secret-Value' };

test('the text never contains the password', () => {
  assert.ok(
    !describeConfig(config).includes('Sup3r-Secret-Value'),
    'The password is visible in the text. A log line must never show a secret. Replace it with ***.',
  );
});

test('the text still shows the base URL and the user', () => {
  const text = describeConfig(config);
  assert.ok(text.includes('http://127.0.0.1:4320'), 'The base URL is not a secret. Keep it in the text.');
  assert.ok(text.includes('user@example.test'), 'The user name is not a secret. Keep it in the text.');
});

test('the text tells the reader a password exists', () => {
  assert.ok(describeConfig(config).includes('***'), 'Show *** where the password was, so the reader knows it is hidden on purpose.');
});
