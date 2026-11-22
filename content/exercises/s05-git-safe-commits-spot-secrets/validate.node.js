import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findSecrets } from './secrets.js';

const diff = [
  'diff --git a/config.js b/config.js', //                                              1
  '--- a/config.js', //                                                                 2
  '+++ b/config.js', //                                                                 3  (file name, not content)
  '@@ -1,8 +1,14 @@', //                                                                4
  " export const config = {", //                                                        5
  "   baseUrl: 'http://127.0.0.1:4320',", //                                            6
  "+  apiKey: 'FAKE-sk_live_51Habcdef0123456789',", //                                  7  SECRET
  '+  timeoutMs: 5000,', //                                                             8
  '+  password: process.env.PASSWORD,', //                                              9  reference
  '+  dbPassword: "hunter2hunter2",', //                                                10 SECRET
  "-  token: 'oldoldoldtoken1',", //                                                    11 removed line
  "+  tokenTimeout: 5000,", //                                                          12 short number, not a secret
  "+  secret: 'changeme-please',", //                                                  13 placeholder
  "+const passwordInput = page.getByLabel('Password');", //                             14 code, not a literal secret
  '+API_KEY=abcd1234efgh5678', //                                                      15 SECRET (env style)
  '+API_KEY=<your-key-here>', //                                                       16 placeholder
  '+-----BEGIN PRIVATE KEY-----', //                                                   17 SECRET
  ' };', //                                                                             18
].join('\n');

test('exactly the secret lines are found, in order', () => {
  assert.deepEqual(findSecrets(diff), [7, 10, 15, 17], 'Expected lines 7 (apiKey literal), 10 (dbPassword literal), 15 (API_KEY= env style) and 17 (private key). Check the placeholders, removed lines and short values are skipped.');
});
test('removed lines and the +++ header are never reported', () => {
  assert.deepEqual(findSecrets("--- a/x\n+++ b/token='abcdefghij'\n-password: 'hunter2hunter2'\n context password='abcdefgh'"), [], 'Only added lines starting with a single + count. "+++" is a file header.');
});
test('references to environment variables are safe', () => {
  assert.deepEqual(findSecrets("+const token = 'x';\n+  token: process.env.TOKEN,\n+  password: `${process.env.PW}`"), [], 'Reading a secret from the environment is the RIGHT way. Short values (under 8 characters) are not flagged either.');
});
test('an empty diff has no secrets', () => {
  assert.deepEqual(findSecrets(''), [], 'No text, no hits.');
});
