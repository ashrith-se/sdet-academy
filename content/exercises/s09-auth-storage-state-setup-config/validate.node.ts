import { test } from 'node:test';
import assert from 'node:assert/strict';
import { config } from './config.ts';

type P = { name: string; dependencies?: string[]; use?: { storageState?: string } };

// A tiny copy of what Playwright does: find the order in which projects run.
function runOrder(projects: P[]): string[] {
  const byName = new Map(projects.map((p) => [p.name, p]));
  const order: string[] = [];
  const visit = (p: P, trail: string[]): void => {
    if (order.includes(p.name)) return;
    if (trail.includes(p.name)) throw new Error(`Projects depend on each other in a circle: ${[...trail, p.name].join(' -> ')}`);
    for (const dep of p.dependencies ?? []) {
      const d = byName.get(dep);
      if (!d) throw new Error(`Project '${p.name}' depends on unknown project '${dep}'`);
      visit(d, [...trail, p.name]);
    }
    order.push(p.name);
  };
  projects.forEach((p) => visit(p, []));
  return order;
}

test('every dependency names a project that exists', () => {
  let order: string[] = [];
  try {
    order = runOrder(config.projects);
  } catch (e) {
    assert.fail(`${(e as Error).message}. Check the spelling of the names in the dependencies list.`);
  }
  assert.ok(order.length >= 2, 'The config should still have the setup project and the chromium project.');
});
test('the setup project runs before the chromium project', () => {
  const order = runOrder(config.projects);
  assert.ok(order.indexOf('setup') < order.indexOf('chromium'), 'The setup project must run first. Is the dependency named exactly "setup"?');
});
test('the real tests reuse the saved state and the setup project does not', () => {
  const setup = config.projects.find((p) => p.name === 'setup');
  const chromium = config.projects.find((p) => p.name === 'chromium');
  assert.ok(setup && chromium, 'Keep both projects: "setup" and "chromium".');
  assert.equal(chromium.use?.storageState, 'playwright/.auth/user.json', 'The chromium project must keep its storageState file.');
  assert.equal(setup.use?.storageState, undefined, 'The setup project creates the file, so it must not read it.');
});
