import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseArgs } from './args.js';

const BASE = ['/usr/bin/node', '/work/script.js'];
const parse = (...rest) => parseArgs([...BASE, ...rest]);
test('the first two entries are node and the script', () => {
  const r = parse();
  assert.equal(r.node, '/usr/bin/node', 'argv[0] is the path of the node program.');
  assert.equal(r.script, '/work/script.js', 'argv[1] is the script being run.');
  assert.deepEqual([r.flags, r.args], [{}, []], 'No user arguments: empty flags and args.');
});
test('long flags with and without values', () => {
  assert.deepEqual(parse('--name=Sam', '--verbose').flags, { name: 'Sam', verbose: true }, '--k=v gives a string; --k alone gives true.');
  assert.deepEqual(parse('--url=http://x.test/?a=1').flags, { url: 'http://x.test/?a=1' }, 'Split at the FIRST = only.');
  assert.deepEqual(parse('--port=4320').flags, { port: '4320' }, 'Values stay strings. Converting is the caller\'s job.');
});
test('negated and short flags', () => {
  assert.deepEqual(parse('--no-color').flags, { color: false }, '--no-key means key is false.');
  assert.deepEqual(parse('-v').flags, { v: true }, 'A short flag.');
  assert.deepEqual(parse('-abc').flags, { a: true, b: true, c: true }, 'Grouped short flags.');
});
test('plain arguments keep their order, mixed with flags', () => {
  const r = parse('file1.txt', '-v', 'file2.txt', '-');
  assert.deepEqual(r.args, ['file1.txt', 'file2.txt', '-'], 'Positional arguments in order; a lone dash is an argument.');
  assert.deepEqual(r.flags, { v: true }, 'The flag is still found between arguments.');
});
test('double dash ends the flags', () => {
  const r = parse('--a', '--', '--not-a-flag', '-x');
  assert.deepEqual(r.flags, { a: true }, 'Only what is before -- is parsed as flags.');
  assert.deepEqual(r.args, ['--not-a-flag', '-x'], 'After -- everything is a plain argument.');
});
