import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { loadContent } from '../../src/server/content/loader.js';
import { SECTIONS } from '../../src/web/sections.js';
import { loadInventory, checkInventory, renderInventoryDoc } from '../../src/server/content/inventory.js';

const contentDir = path.resolve('content');
const curriculum = loadContent(contentDir).curriculum;
const inv = loadInventory(contentDir);

describe('master curriculum inventory (baseline)', () => {
  it('is internally consistent: stages 0-23, levels 1-24, skills, lessons, projects, assessments', () => {
    expect(checkInventory(inv, curriculum.lessons)).toEqual([]);
  });

  it('maps every stage to a navigation section that the UI really has', () => {
    const navIds = new Set(SECTIONS.map((s) => s.dataSection ?? s.id)); // a data section may be presented as several sidebar entries (JS and TS foundations)
    for (const st of inv.stages) expect(navIds.has(st.section), `stage ${st.stage} section ${st.section}`).toBe(true);
  });

  it('keeps JavaScript and TypeScript as separate tracks', () => {
    expect(inv.topics.some((t) => t.tracks === 'js')).toBe(true);
    expect(inv.topics.some((t) => t.tracks === 'ts')).toBe(true);
    // every Playwright-era topic that needs implementation evidence is tracked for both languages
    const pw = inv.topics.filter((t) => t.stage >= 6 && t.stage <= 19 && t.depthTarget === 'hands-on');
    expect(pw.every((t) => t.tracks === 'both' || t.tracks === 'shared')).toBe(true);
  });

  it('explicitly covers the governance checklist areas', () => {
    const text = JSON.stringify(inv.topics).toLowerCase();
    for (const term of [
      'fixture', 'browsercontext', 'storage state', 'test data', 'framework', 'apirequestcontext', 'page.route',
      'har', 'github actions', 'trace viewer', 'sharding', 'secrets', 'sql', 'visual regression', 'websocket', 'shadow dom',
    ]) {
      expect(text, `inventory must mention "${term}"`).toContain(term);
    }
  });

  it('docs/MASTER_CURRICULUM.md is up to date with the JSON (run: npm run curriculum:doc)', () => {
    const onDisk = fs.readFileSync(path.resolve('docs', 'MASTER_CURRICULUM.md'), 'utf8').replace(/\r\n/g, '\n');
    expect(onDisk).toBe(renderInventoryDoc(inv, curriculum.lessons).replace(/\r\n/g, '\n'));
  });
});
