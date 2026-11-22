/**
 * Content authoring workflow for parallel authors (see docs/CONTENT_GUIDE.md).
 *
 *   npx tsx scripts/content-tool.ts sandbox <author>   -> builds .runtime/sandbox/<author>/content (= content/ + your work-in-progress overlay)
 *                                                         and prints its path. Test with: ACADEMY_CONTENT_DIR=<that path> npx vitest run ...
 *   npx tsx scripts/content-tool.ts install <author>   -> copies your overlay into content/ (only after the sandbox validates)
 *
 * Authors write ONLY under content/_wip/<author>/ using the same folders as content/ (lessons/, exercises/, quizzes/, curriculum.d/).
 * That keeps half-written lessons from breaking everyone else's test runs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { loadContent } from '../src/server/content/loader.js';
import { loadInventory, checkInventory } from '../src/server/content/inventory.js';

const [cmd, author] = process.argv.slice(2);
if (!cmd || !author || !/^[a-z0-9-]+$/.test(author) || !['sandbox', 'install'].includes(cmd)) {
  console.error('usage: content-tool.ts sandbox|install <author>');
  process.exit(2);
}
const content = path.resolve('content');
const wip = path.join(content, '_wip', author);
if (!fs.existsSync(wip)) {
  console.error(`nothing to do: ${wip} does not exist`);
  process.exit(2);
}

function copyDir(src: string, dst: string, skip: (rel: string) => boolean = () => false, rel = ''): number {
  let n = 0;
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (skip(r)) continue;
    const s = path.join(src, e.name);
    const d = path.join(dst, e.name);
    if (e.isDirectory()) n += copyDir(s, d, skip, r);
    else {
      fs.copyFileSync(s, d);
      n++;
    }
  }
  return n;
}

const sandbox = path.resolve('.runtime', 'sandbox', author, 'content');
fs.rmSync(path.resolve('.runtime', 'sandbox', author), { recursive: true, force: true });
copyDir(content, sandbox, (r) => r === '_wip' || r.startsWith('_wip/'));
const overlaid = copyDir(wip, sandbox);

// Validate the merged tree exactly as the server would, plus the curriculum baseline rules.
let problems: string[];
try {
  const store = loadContent(sandbox);
  problems = checkInventory(loadInventory(sandbox), store.curriculum.lessons);
} catch (e) {
  console.error(`SANDBOX INVALID: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
}
if (problems.length) {
  console.error('INVENTORY PROBLEMS:\n' + problems.join('\n'));
  process.exit(1);
}

if (cmd === 'sandbox') {
  console.log(`sandbox ok (${overlaid} overlay files): ${sandbox}`);
} else {
  const n = copyDir(wip, content);
  console.log(`installed ${n} files from ${author} into content/`);
}
