import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installAdvice } from './advice.js';

const cases = [
  ['npm error code E404\nnpm error 404 Not Found - GET https://registry.example.test/tiny-greter', 'check-name-and-version'],
  ['npm error code ETIMEDOUT\nnpm error network request to https://registry.example.test failed', 'check-network-and-approved-proxy'],
  ['npm error code ENOTFOUND', 'check-network-and-approved-proxy'],
  ['npm error code E403\nnpm error 403 Forbidden - GET https://registry.example.test/x', 'request-access'],
  ['npm error 407 Proxy Authentication Required', 'request-access'],
  ['npm error code SELF_SIGNED_CERT_IN_CHAIN', 'ask-it-for-certificate-setup'],
  ['npm error code UNABLE_TO_VERIFY_LEAF_SIGNATURE', 'ask-it-for-certificate-setup'],
  ['npm error code EACCES\nnpm error syscall mkdir', 'install-locally-without-elevation'],
  ['npm error code EPERM', 'install-locally-without-elevation'],
  ['something completely different', 'read-full-error-and-ask-team'],
];
for (const [text, expected] of cases) {
  test('advice for: ' + text.split('\n')[0], () => {
    assert.equal(installAdvice(text), expected, 'Expected "' + expected + '". Never advise disabling security checks, using admin rights or unreviewed downloads.');
  });
}
test('no advice ever bypasses a control', () => {
  for (const [text] of cases) {
    assert.doesNotMatch(installAdvice(text), /disable|administrator|admin|random|someone/, 'The advice code must not suggest bypassing a control.');
  }
});
