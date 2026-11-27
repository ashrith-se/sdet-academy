import { test, expect } from '@playwright/test';

test('record a HAR file, then replay it without the server', async ({ browser, baseURL, request }) => {
  // Part 1: record. The file is written when the context closes.
  const recording = await browser.newContext({ baseURL });
  const recordingPage = await recording.newPage();
  await recordingPage.routeFromHAR('lab.har', { url: '**/api/lab/net/**', update: true, updateContent: 'embed' });
  await recordingPage.goto('/net-har.html');
  await expect(recordingPage.getByTestId('har-status')).toHaveText('All 3 calls finished');
  await recording.close();

  // Ask the server how many calls it has seen so far.
  const before = await (await request.get('/api/lab/net/hits')).json();

  // Part 2: replay in a new context.
  const replay = await browser.newContext({ baseURL });
  const replayPage = await replay.newPage();
  // 👉 YOUR TURN: this line records again. Replace `update: true` with `notFound: 'abort'`.
  await replayPage.routeFromHAR('lab.har', { url: '**/api/lab/net/**', notFound: 'abort' });
  await replayPage.goto('/net-har.html');
  await expect(replayPage.getByTestId('har-status')).toHaveText('All 3 calls finished');
  await expect(replayPage.getByTestId('har-profile')).toHaveText('Profile: Sam Rivers');
  await replay.close();

  // The server must not have seen any new call.
  const after = await (await request.get('/api/lab/net/hits')).json();
  expect(after, 'The replay should not reach the server. Did you replace update: true?').toEqual(before);
});
