/* global process */
// Clean throwaway DB and make sure the web bundle is built before the e2e server starts.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

fs.rmSync('.runtime/e2e', { recursive: true, force: true });
fs.mkdirSync('.runtime/e2e', { recursive: true });
const r = spawnSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build'], { stdio: 'inherit' });
process.exit(r.status ?? 1);
