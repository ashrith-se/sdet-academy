import fs from 'node:fs';
import path from 'node:path';
import { Curriculum } from '../src/shared/schemas.js';
import { loadInventory, renderInventoryDoc, checkInventory } from '../src/server/content/inventory.js';

const contentDir = path.resolve('content');
const curriculum = Curriculum.parse(JSON.parse(fs.readFileSync(path.join(contentDir, 'curriculum.json'), 'utf8')));
const inv = loadInventory(contentDir);
const problems = checkInventory(inv, curriculum.lessons);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
fs.writeFileSync(path.resolve('docs', 'MASTER_CURRICULUM.md'), renderInventoryDoc(inv, curriculum.lessons));
console.log('docs/MASTER_CURRICULUM.md written');
