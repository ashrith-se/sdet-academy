import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { checkReport } from './check-report.ts';

const base = process.env.PRACTICE_URL;
const GOOD = 'id,name,score\n1,Ada,90\n2,Ben,85\n3,Cy,77\n';

// A small fake server that answers with a report we choose.
async function withFakeReport(body, run) {
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/csv', 'content-disposition': 'attachment; filename="report.csv"' });
    res.end(body);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    await run(`http://127.0.0.1:${server.address().port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('the real report passes the check', async () => {
  await assert.doesNotReject(checkReport(base), 'The healthy report should pass. Is your content check too strict?');
});

test('an empty report is refused', async () => {
  await withFakeReport('', async (url) => {
    await assert.rejects(checkReport(url), 'A report with 0 bytes must make checkReport throw. Compare the body with the expected text.');
  });
});

test('a report with one wrong number is refused', async () => {
  await withFakeReport(GOOD.replace('Ben,85', 'Ben,58'), async (url) => {
    await assert.rejects(checkReport(url), 'The line 2,Ben,85 is changed. checkReport must notice and throw.');
  });
});

test('a report with the right text passes', async () => {
  await withFakeReport(GOOD, async (url) => {
    await assert.doesNotReject(checkReport(url), 'The right text must pass.');
  });
});
