import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from './report.js';

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
test('readReport reads reports/2024/summary.json', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'report-'));
  try {
    fs.mkdirSync(path.join(dir, 'reports', '2024'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'reports', '2024', 'summary.json'), '{"ok":true}');
    assert.equal(m.readReport(dir), '{"ok":true}', 'The function could not find the file. The path must be reports, then 2024, then summary.json.');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
