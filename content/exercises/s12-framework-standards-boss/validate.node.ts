import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reviewProject } from './review.ts';

test('a clean project has no problems', () => {
  const clean = ['tests/login.spec.ts', 'pages/LoginPage.ts', 'config/env.ts', '.env.example', 'README.md'];
  assert.deepEqual(reviewProject(clean), [], 'These files follow every rule, so the list of problems must be empty. Is .env.example wrongly flagged?');
});

test('a test file without .spec.ts is reported', () => {
  assert.deepEqual(reviewProject(['tests/login.ts']), ['tests/login.ts: test files must end with .spec.ts'], 'Rule 1: files under tests/ must end with .spec.ts.');
});

test('a committed .env file is reported, also inside a folder', () => {
  assert.deepEqual(reviewProject(['.env']), ['.env: secret file must not be committed'], 'Rule 2: a file called .env must be reported.');
  assert.deepEqual(reviewProject(['config/.env']), ['config/.env: secret file must not be committed'], 'Rule 2 also applies to .env inside a folder.');
});

test('a page object without the Page suffix is reported', () => {
  assert.deepEqual(reviewProject(['pages/Login.ts']), ['pages/Login.ts: page objects must end with Page.ts'], 'Rule 3: files under pages/ must end with Page.ts.');
});

test('several problems come out in path order', () => {
  const messy = ['tests/a.ts', '.env', 'pages/B.ts', 'tests/ok.spec.ts'];
  assert.deepEqual(
    reviewProject(messy),
    ['tests/a.ts: test files must end with .spec.ts', '.env: secret file must not be committed', 'pages/B.ts: page objects must end with Page.ts'],
    'Report one text per problem, in the same order as the paths.',
  );
});
