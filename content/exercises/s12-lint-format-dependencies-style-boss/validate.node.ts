import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prettier, allowed, lockfile, ciInstall } from './team-style.ts';

test('the Prettier config follows the five team rules', () => {
  assert.equal(prettier.printWidth, 100, 'printWidth must be the number 100 (lines up to 100 characters).');
  assert.equal(prettier.tabWidth, 2, 'tabWidth must be the number 2 (two spaces).');
  assert.equal(prettier.semi, true, 'semi must be true: the team ends every statement with a semicolon.');
  assert.equal(prettier.singleQuote, true, 'singleQuote must be true: the team uses single quotes.');
  assert.equal(prettier.trailingComma, 'all', 'trailingComma must be "all": a comma after the last item wherever it is allowed.');
});

test('the Prettier config has no unknown options', () => {
  const known = ['printWidth', 'tabWidth', 'semi', 'singleQuote', 'trailingComma', 'useTabs'];
  for (const key of Object.keys(prettier)) assert.ok(known.includes(key), '"' + key + '" is not a Prettier option this lesson uses. Check the spelling.');
});

test('each range lists exactly the versions it allows', () => {
  const truth: Record<string, string[]> = {
    '^1.4.2': ['1.4.2', '1.4.9', '1.9.0'],
    '~1.4.2': ['1.4.2', '1.4.9'],
    '1.4.2': ['1.4.2'],
    '*': ['1.4.1', '1.4.2', '1.4.9', '1.9.0', '2.0.0'],
  };
  for (const [range, want] of Object.entries(truth)) {
    const got = [...(allowed[range] ?? [])].sort();
    assert.deepEqual(got, [...want].sort(), 'Range ' + range + ': you listed ' + JSON.stringify(got) + '. A caret (^) stays below the next major number. A tilde (~) stays below the next minor number. An exact version allows one version. A star allows all.');
  }
});

test('the lockfile and the CI command are correct', () => {
  assert.equal(lockfile, 'package-lock.json', 'The file that records exact versions is package-lock.json.');
  assert.equal(ciInstall, 'npm ci', 'On a CI machine use "npm ci". It installs exactly what the lockfile says and fails if package.json disagrees.');
});
