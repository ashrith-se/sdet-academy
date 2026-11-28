import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readme } from './readme.ts';

// Splits the README into sections by its "## " headings.
function sections(text: string): Map<string, string> {
  const out = new Map<string, string>();
  let current = '';
  for (const line of text.split('\n')) {
    const m = /^##\s+(.+?)\s*$/.exec(line);
    if (m) {
      current = m[1]!;
      out.set(current, '');
    } else if (current) {
      out.set(current, out.get(current) + line + '\n');
    }
  }
  return out;
}
// Returns the text inside code fences (``` or ~~~).
function codeOf(body: string): string {
  const fence = new RegExp('(?:~~~|\\x60\\x60\\x60)[a-z]*\\n([\\s\\S]*?)(?:~~~|\\x60\\x60\\x60)', 'g');
  return [...body.matchAll(fence)].map((m) => m[1]).join('\n');
}
const REQUIRED = ['Requirements', 'Setup', 'Run the tests', 'Environments and secrets', 'Folder structure', 'Add a new test'];

test('the README has a title and every required section', () => {
  assert.match(readme, /^# .+/m, 'Start with a title line: # Shop Tests');
  const s = sections(readme);
  for (const name of REQUIRED) assert.ok(s.has(name), 'A section is missing: ## ' + name + '. Found sections: ' + [...s.keys()].join(', '));
});

test('no section is empty or still a to-do', () => {
  const s = sections(readme);
  for (const name of REQUIRED) {
    const body = (s.get(name) ?? '').trim();
    assert.ok(body.length >= 30, 'The section "' + name + '" is too short. Write at least a sentence or a command block.');
    assert.ok(!/\bTODO\b/.test(body), 'The section "' + name + '" still says TODO.');
  }
});

test('the Run section has the three commands inside code blocks', () => {
  const body = sections(readme).get('Run the tests') ?? '';
  const code = codeOf(body);
  assert.match(code, /^\s*npx playwright test\s*$/m, 'Show the command that runs all tests inside a code block: npx playwright test');
  assert.match(code, /^\s*npx playwright test \S+\.spec\.(ts|js)\s*$/m, 'Show how to run ONE file, for example: npx playwright test tests/login.spec.ts');
  assert.match(code, /^\s*npx playwright show-report\s*$/m, 'Show how to open the report: npx playwright show-report');
});

test('the Setup section installs packages and the browser', () => {
  const code = codeOf(sections(readme).get('Setup') ?? '');
  assert.match(code, /npm ci/);
  assert.match(code, /npx playwright install/);
});

test('the secrets section names the variables and holds no secret value', () => {
  const body = sections(readme).get('Environments and secrets') ?? '';
  assert.match(body, /TEST_ENV/, 'Name the variable that chooses the environment: TEST_ENV');
  assert.match(body, /TEST_PASSWORD/, 'Name the secret variable: TEST_PASSWORD');
  assert.ok(!/Password123!/.test(readme), 'A README must not contain a password value. Name the variable only.');
});

test('the folder section lists every folder of the framework', () => {
  const body = sections(readme).get('Folder structure') ?? '';
  for (const dir of ['tests', 'pages', 'components', 'fixtures', 'api', 'data', 'config', 'utils']) {
    assert.match(body, new RegExp('^' + dir + '/', 'm'), 'The folder list must include the line for ' + dir + '/');
  }
});
