import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planProject } from './project.js';

const REG = { express: '5.1.0', vitest: '3.0.5', zod: '3.24.1' };
test('a full plan produces ordered, pretty JSON', () => {
  const r = planProject({ name: 'tiny-greeter', description: 'Says hello', module: true, scripts: { greet: 'node greet.js' }, dependencies: ['zod', 'express'], devDependencies: ['vitest'] }, REG);
  const p = JSON.parse(r.text);
  assert.deepEqual(Object.keys(p), ['name', 'version', 'description', 'private', 'type', 'scripts', 'dependencies', 'devDependencies'], 'Keys must come in the documented order.');
  assert.deepEqual(p.dependencies, { express: '^5.1.0', zod: '^3.24.1' }, 'Versions come from the registry with a caret; names sorted.');
  assert.deepEqual(p.devDependencies, { vitest: '^3.0.5' }, 'Dev dependencies likewise.');
  assert.equal(p.version, '0.1.0', 'version is 0.1.0.');
  assert.equal(p.type, 'module', 'module: true gives "module".');
  assert.ok(r.text.endsWith('}\n'), 'End the text with a newline.');
  assert.ok(r.text.split('\n')[1].startsWith('  "name"'), 'Indent with two spaces.');
  assert.deepEqual(r.blocked, [], 'Everything was available.');
});
test('a minimal plan leaves out empty sections', () => {
  const r = planProject({ name: 'mini' }, REG);
  assert.deepEqual(Object.keys(JSON.parse(r.text)), ['name', 'version', 'private', 'type'], 'No description, scripts or dependencies: those keys must not appear.');
  assert.equal(JSON.parse(r.text).type, 'commonjs', 'module not set: commonjs.');
});
test('packages that cannot be installed are reported, not invented', () => {
  const r = planProject({ name: 'blocked-demo', dependencies: ['express', 'left-pad'], devDependencies: ['left-pad', 'playwright-magic'] }, REG);
  assert.deepEqual(JSON.parse(r.text).dependencies, { express: '^5.1.0' }, 'left-pad is not in the approved registry: leave it out.');
  assert.equal(JSON.parse(r.text).devDependencies, undefined, 'Nothing installable in devDependencies: the section is omitted.');
  assert.deepEqual(r.blocked, ['left-pad', 'playwright-magic'], 'List each blocked name once, sorted.');
});
test('duplicates in the plan are collapsed', () => {
  const r = planProject({ name: 'dupes', dependencies: ['zod', 'zod'] }, REG);
  assert.deepEqual(JSON.parse(r.text).dependencies, { zod: '^3.24.1' }, 'A package appears once.');
});
test('an illegal name is rejected', () => {
  assert.throws(() => planProject({ name: 'Bad Name' }, REG), Error, 'Capitals and spaces are not allowed.');
  assert.throws(() => planProject({ name: '.hidden' }, REG), Error, 'A leading dot is not allowed.');
  assert.doesNotThrow(() => planProject({ name: '@acme/tool' }, REG), 'Scoped names are fine.');
});
