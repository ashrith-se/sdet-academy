import { test, expect } from '@playwright/test';
import fs from 'node:fs';

// 👉 YOUR TURN: replace every 'TODO' below.
const secretRequestHeader = 'authorization';
const secretResponseHeader = 'set-cookie';
const secretValue = 'demo-key-123456';
const oldTheme = '"theme":"light"';
const newTheme = '"theme":"dark"';

test('a cleaned and edited HAR file still replays', async ({ browser, baseURL }) => {
  // Record.
  const recording = await browser.newContext({ baseURL });
  const recordingPage = await recording.newPage();
  await recordingPage.routeFromHAR('lab.har', { url: '**/api/lab/net/**', update: true, updateContent: 'embed' });
  await recordingPage.goto('/net-har.html');
  await expect(recordingPage.getByTestId('har-status')).toHaveText('All 3 calls finished');
  await recording.close();

  // Edit and clean the file. This code is ready for you.
  const har = JSON.parse(fs.readFileSync('lab.har', 'utf8'));
  for (const entry of har.log.entries) {
    entry.request.headers = entry.request.headers.filter((h: { name: string }) => h.name.toLowerCase() !== secretRequestHeader);
    entry.response.headers = entry.response.headers.filter((h: { name: string }) => h.name.toLowerCase() !== secretResponseHeader);
    entry.request.cookies = [];
    entry.response.cookies = [];
    if (entry.response.content.text) {
      entry.response.content.text = entry.response.content.text.replace(secretValue, 'removed').replace(oldTheme, newTheme);
    }
  }
  fs.writeFileSync('lab.har', JSON.stringify(har));

  // The file must hold no secrets.
  const saved = fs.readFileSync('lab.har', 'utf8');
  for (const secret of ['demo-token-abc', 'demo-session-123', 'demo-key-123456']) {
    expect(saved.includes(secret), `The file still contains the secret ${secret}.`).toBe(false);
  }

  // Replay the edited file.
  const replay = await browser.newContext({ baseURL });
  const replayPage = await replay.newPage();
  await replayPage.routeFromHAR('lab.har', { url: '**/api/lab/net/**', notFound: 'abort' });
  await replayPage.goto('/net-har.html');
  await expect(replayPage.getByTestId('har-settings')).toHaveText('Settings: theme dark, language en');
  await replay.close();
});
