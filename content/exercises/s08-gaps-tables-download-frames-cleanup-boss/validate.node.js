import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import { saveReport } from './save-report.js';

const base = process.env.PRACTICE_URL;
const GOOD = 'id,name,score\n1,Ada,90\n2,Ben,85\n3,Cy,77\n';

const leftovers = () => fs.readdirSync(process.cwd()).filter((name) => name.startsWith('report-'));

// A small fake server that answers with a status and a body we choose.
async function withFakeServer(status, body, run) {
  const server = http.createServer((req, res) => {
    res.writeHead(status, { 'content-type': 'text/csv' });
    res.end(body);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    await run(`http://127.0.0.1:${server.address().port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('it returns the text of the report', async () => {
  const r = await saveReport(base);
  assert.equal(r.saved, GOOD, `The saved text should be the whole report. You got: ${JSON.stringify(r.saved)}.`);
});

test('the folder is removed after a good run', async () => {
  const r = await saveReport(base);
  assert.equal(fs.existsSync(r.folder), false, 'The folder still exists. Remove it in the finally block with rm(folder, { recursive: true, force: true }).');
  assert.deepEqual(leftovers(), [], `These folders are left behind: ${leftovers().join(', ')}.`);
});

test('an empty report is refused and the folder is still removed', async () => {
  await withFakeServer(200, '', async (url) => {
    await assert.rejects(saveReport(url), 'An empty report must make saveReport throw an Error.');
  });
  assert.deepEqual(leftovers(), [], `A failed run must clean up too. These folders are left behind: ${leftovers().join(', ')}.`);
});

test('a failed download throws and leaves no folder', async () => {
  await withFakeServer(500, 'oops', async (url) => {
    await assert.rejects(saveReport(url), 'A status 500 must make saveReport throw an Error.');
  });
  assert.deepEqual(leftovers(), [], `A failed run must clean up too. These folders are left behind: ${leftovers().join(', ')}.`);
});
