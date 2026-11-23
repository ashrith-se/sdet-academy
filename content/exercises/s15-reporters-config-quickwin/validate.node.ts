import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reporter } from './reporters.ts';

const find = (name: string) => reporter.find((r) => r[0] === name);

test('all four reporters are present', () => {
  assert.deepEqual(reporter.map((r) => r[0]), ['list', 'json', 'junit', 'html'], 'Keep these four reporters in this order: list, json, junit, html. You have: ' + JSON.stringify(reporter.map((r) => r[0])));
});
test('the JSON file name ends in .json', () => {
  assert.ok(String(find('json')?.[1]?.outputFile).endsWith('.json'), 'The json reporter should write a file that ends in .json.');
});
test('the JUnit file name ends in .xml', () => {
  assert.ok(String(find('junit')?.[1]?.outputFile).endsWith('.xml'), 'JUnit results are XML, so the file name should end in .xml. You wrote "' + find('junit')?.[1]?.outputFile + '".');
});
test('the HTML report never opens by itself', () => {
  assert.equal(find('html')?.[1]?.open, 'never', 'Set open to "never" so a pipeline does not wait for a browser window. You wrote "' + find('html')?.[1]?.open + '".');
});
