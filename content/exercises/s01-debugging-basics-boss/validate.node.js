import { test } from 'node:test';
import assert from 'node:assert/strict';
import { triageError } from './triage.js';

const t = (s) => triageError(s);
test('undefined access points at the first user frame', () => {
  const r = t("TypeError: Cannot read properties of undefined (reading 'city')\n    at getCity (file:///work/app.mjs:2:23)\n    at main (file:///work/app.mjs:7:38)\n    at ModuleJob.run (node:internal/modules/esm/module_job:561:25)");
  assert.deepEqual(r, { category: 'undefined-access', where: { file: '/work/app.mjs', line: 2, column: 23 } }, 'The first frame is your getCity at line 2. Reading a property of undefined is "undefined-access".');
  assert.equal(t('TypeError: Cannot read properties of null (reading "x")\n    at f (/a.js:1:1)').category, 'undefined-access', 'null counts too.');
});
test('the other TypeErrors', () => {
  assert.equal(t('TypeError: res.json is not a function\n    at /a.js:3:9').category, 'not-a-function', 'Calling something that is not a function.');
  assert.equal(t('TypeError: Assignment to constant variable.\n    at file:///a.mjs:2:7').category, 'const-assignment', 'const cannot be reassigned.');
  assert.equal(t('TypeError: Invalid URL\n    at new URL (node:internal/url:816:25)\n    at go (/a.js:5:3)').category, 'wrong-type', 'Any other TypeError.');
});
test('syntax, reference and range errors', () => {
  assert.equal(t("SyntaxError: Unexpected token ';'\n    at compileSourceTextModule (node:internal/modules/esm/utils:319:16)").category, 'syntax', 'Broken code.');
  assert.equal(t('ReferenceError: nmae is not defined\n    at file:///C:/p/d.mjs:1:13').category, 'not-defined', 'A name that does not exist.');
  assert.equal(t('RangeError: Invalid array length\n    at /a.js:1:1').category, 'range', 'A value out of its allowed range.');
});
test('module problems have only internal frames, so there is nothing of yours to point at', () => {
  const r = t("Error [ERR_MODULE_NOT_FOUND]: Cannot find module '/p/nope.mjs' imported from /p/e.mjs\n    at finalizeResolution (node:internal/modules/esm/resolve:272:11)\n    at moduleResolve (node:internal/modules/esm/resolve:864:10)");
  assert.deepEqual(r, { category: 'module-not-found', where: null }, 'Only node:internal frames: where is null. The message (imported from ...) names the real culprit.');
  assert.equal(t("Error: Cannot find module 'lodash'\n    at /p/a.js:1:1").category, 'module-not-found', 'The message alone is enough too.');
});
test('files, network, assertions and anything else', () => {
  assert.equal(t("Error: ENOENT: no such file or directory, open 'data.json'\n    at async open (node:internal/fs/promises:639:25)\n    at async load (/p/a.mjs:4:10)").category, 'file-not-found', 'ENOENT is "no such file".');
  assert.deepEqual(t("Error: ENOENT: no such file or directory, open 'data.json'\n    at async open (node:internal/fs/promises:639:25)\n    at async load (/p/a.mjs:4:10)").where, { file: '/p/a.mjs', line: 4, column: 10 }, 'The first non-internal frame, even behind an async prefix.');
  assert.equal(t('TypeError: fetch failed\n    at node:internal/deps/undici/undici:13510:13').category, 'wrong-type', 'A plain TypeError message without ECONN codes stays wrong-type.');
  assert.equal(t('Error: connect ECONNREFUSED 127.0.0.1:4320\n    at /p/a.js:1:1').category, 'network', 'Connection refused.');
  assert.equal(t('AssertionError [ERR_ASSERTION]: Expected values to be strictly equal\n    at /p/a.test.js:5:10').category, 'assertion', 'A failed check in a test.');
  assert.equal(t('Error: something odd\n    at /p/a.js:1:1').category, 'other', 'Nothing matches.');
});
test('node_modules frames are skipped when looking for your code', () => {
  const r = t('TypeError: x is not a function\n    at run (/p/node_modules/lib/index.js:10:5)\n    at main (/p/src/app.js:3:2)');
  assert.deepEqual(r.where, { file: '/p/src/app.js', line: 3, column: 2 }, 'Library frames are not where YOU fix it.');
});
