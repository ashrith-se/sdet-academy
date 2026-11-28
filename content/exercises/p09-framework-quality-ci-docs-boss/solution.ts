// Project 9, part 3, final task: the framework review checklist, written as code.
// A review looks at a framework and lists what is wrong. Each check below has an id, a message and a rule.
// The rule "fails" returns true when the framework has that problem.

export type Snapshot = {
  folders: string[]; // the top-level folders of the project
  hasReadme: boolean;
  readmeHasRunCommand: boolean; // the README shows how to run the tests
  webAddressInTests: boolean; // a web address is typed inside test files
  secretsInRepo: boolean; // a password or token is typed in a file
  locatorsInTests: boolean; // locators are written inside tests, not in page objects
  usesFixtures: boolean;
  trace: 'off' | 'on' | 'on-first-retry' | 'retain-on-failure';
  hardWaits: number; // how many fixed sleeps such as waitForTimeout the tests contain
  sharedStateBetweenTests: boolean; // a test needs another test to run first
  ciFile: boolean; // a CI workflow file exists
};
export type Finding = { id: string; message: string };
type Check = { id: string; message: string; fails: (s: Snapshot) => boolean };

const REQUIRED_FOLDERS = ['tests', 'pages', 'fixtures', 'config'];

const CHECKS: Check[] = [
  { id: 'structure', message: 'The project needs the folders tests, pages, fixtures and config.', fails: (s) => REQUIRED_FOLDERS.some((f) => !s.folders.includes(f)) },
  { id: 'readme', message: 'Add a README that shows how to run the tests.', fails: (s) => !s.hasReadme || !s.readmeHasRunCommand },
  { id: 'web-address-in-tests', message: 'Move web addresses out of the tests. Use baseURL in the config.', fails: (s) => s.webAddressInTests },
  { id: 'secrets-in-repo', message: 'Remove typed secrets. Read them from the environment or the CI secret store.', fails: (s) => s.secretsInRepo },
  { id: 'locators-in-tests', message: 'Move locators into page objects.', fails: (s) => s.locatorsInTests },
  { id: 'no-fixtures', message: 'Use fixtures to prepare data and page objects.', fails: (s) => !s.usesFixtures },
  { id: 'no-trace', message: 'Turn on traces, for example on-first-retry, so failures can be replayed.', fails: (s) => s.trace === 'off' },
  { id: 'hard-waits', message: 'Replace fixed sleeps with web-first checks that wait.', fails: (s) => s.hardWaits > 0 },
  { id: 'shared-state', message: 'Make each test start from its own data, so tests can run in any order.', fails: (s) => s.sharedStateBetweenTests },
  { id: 'no-ci', message: 'Add a CI workflow that runs the tests on every push.', fails: (s) => !s.ciFile },
];

export function reviewFramework(snapshot: Snapshot): Finding[] {
  return CHECKS.filter((c) => c.fails(snapshot)).map((c) => ({ id: c.id, message: c.message }));
}
