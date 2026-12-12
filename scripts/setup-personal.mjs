// One-command setup for a fresh copy of the project. Safe to run more than once.
//   node scripts/setup-personal.mjs            full setup: fix registry addresses, npm ci, install Chromium, type-check
//   node scripts/setup-personal.mjs --check    only check Node and the lockfile (no network, nothing is installed)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import process from 'node:process';

const check = process.argv.includes('--check');
const win = process.platform === 'win32';
const log = (m) => console.log(m);
let problems = 0;
const fail = (m) => {
  problems++;
  console.error('PROBLEM: ' + m);
};

// 1. Node version (the app uses node:sqlite, which needs Node 22.5 or newer; the project was built on Node 24)
const [major, minor] = process.versions.node.split('.').map(Number);
log(`Node ${process.versions.node} on ${process.platform}/${process.arch}`);
if (major < 22 || (major === 22 && minor < 5)) fail('Node 22.5 or newer is needed (Node 24 is recommended, see .nvmrc).');
else if (major < 24) log('Note: built and tested on Node 24. If anything looks odd, install Node 24.');

// 2. Package addresses in the lockfile must point at the public npm registry
const lockPath = 'package-lock.json';
if (!fs.existsSync(lockPath)) {
  fail('package-lock.json is missing. Do not run plain "npm install": it would pick newer package versions.');
} else {
  const text = fs.readFileSync(lockPath, 'utf8');
  const re = /https?:\/\/[^"\/\s]+\/repository\/[^"\/\s]+\//g;
  const n = (text.match(re) || []).length;
  if (n > 0) {
    if (check) fail(`${n} package addresses in package-lock.json point at a private registry. Run this script without --check to fix them.`);
    else {
      fs.writeFileSync(lockPath + '.bak', text);
      fs.writeFileSync(lockPath, text.replace(re, 'https://registry.npmjs.org/'));
      log(`Fixed ${n} private registry addresses in package-lock.json (backup: package-lock.json.bak)`);
    }
  } else log('package-lock.json uses the public registry: good.');
}
if (fs.existsSync('.npmrc')) log('Note: an .npmrc file exists. If npm cannot reach the registry, check it.');

function run(cmd, args, label) {
  log(`\n> ${label}`);
  const r = spawnSync(cmd, args, { stdio: 'inherit', shell: win }); // .cmd files need a shell on Windows
  if (r.status !== 0) {
    fail(`${label} failed (exit code ${r.status}).`);
    return false;
  }
  return true;
}

if (!check && problems === 0) {
  if (run('npm', ['ci'], 'npm ci') && run('npx', ['playwright', 'install', 'chromium'], 'npx playwright install chromium')) {
    run('npm', ['run', 'typecheck'], 'npm run typecheck');
  }
}

if (problems) {
  console.error(`\n${problems} problem(s). Read README.md for setup guidance.`);
  process.exit(1);
}
log(check ? '\nCheck passed.' : '\nSetup finished. Start the app with:  npm start   then open http://127.0.0.1:4310');
