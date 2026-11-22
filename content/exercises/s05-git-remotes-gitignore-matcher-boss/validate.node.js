import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isIgnored } from './matcher.js';

const check = (path, patterns, want, why) => assert.equal(isIgnored(path, patterns), want, `isIgnored(${JSON.stringify(path)}, ${JSON.stringify(patterns)}) should be ${want}. ${why}`);

test('simple names match at any depth', () => {
  check('a/b/debug.log', ['*.log'], true, '*.log has no slash, so it matches the file name at any depth.');
  check('readme.md', ['*.log'], false, 'A different extension is not matched.');
});
test('question mark matches one character', () => {
  check('file1.txt', ['file?.txt'], true, '? matches exactly one character.');
  check('file12.txt', ['file?.txt'], false, '? never matches two characters.');
});
test('directory-only patterns', () => {
  check('dist/a.js', ['dist/'], true, 'dist/ ignores everything inside a dist directory.');
  check('src/dist/a.js', ['dist/'], true, 'dist/ has no slash in the middle, so it matches a dist directory at any depth.');
  check('dist', ['dist/'], false, 'A FILE named dist is not a directory, so dist/ does not match it.');
});
test('anchored patterns only match from the root', () => {
  check('dist/a.js', ['/dist/'], true, 'Leading slash: top-level dist.');
  check('src/dist/a.js', ['/dist/'], false, 'Leading slash anchors to the root, so src/dist is not matched.');
  check('auth/state.json', ['auth/state.json'], true, 'A slash in the middle anchors the pattern.');
  check('docs/auth/state.json', ['auth/state.json'], false, 'Anchored: only the top-level auth folder.');
});
test('the last matching pattern wins', () => {
  check('important.log', ['*.log', '!important.log'], false, 'The exception comes last and wins.');
  check('important.log', ['!important.log', '*.log'], true, 'Here *.log comes last and wins.');
});
test('a file inside an ignored directory cannot be re-included', () => {
  check('logs/keep.txt', ['logs/', '!logs/keep.txt'], true, 'Git never looks inside an ignored directory, so the exception cannot rescue the file.');
  check('logs/keep.txt', ['logs/*', '!logs/keep.txt'], false, 'logs/* ignores the contents but not the directory, so the exception works.');
});
test('comments, blank lines and trailing spaces', () => {
  check('a.log', ['# comment', '', '   ', '*.log   '], true, 'Skip comments and blank lines; trailing spaces are trimmed.');
  check('#x', ['# comment'], false, 'A comment line is not a pattern.');
});
test('dots in patterns are literal', () => {
  check('axenv', ['.env'], false, 'The dot in .env must be escaped: it matches a literal dot only.');
  check('.env', ['.env'], true, 'The name .env itself is ignored.');
});
