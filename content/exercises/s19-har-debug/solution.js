import { test, expect } from '@playwright/test';

test('replay the saved calls and keep the real page', async ({ browser, baseURL, request }) => {
  const recording = await browser.newContext({ baseURL });
  const recordingPage = await recording.newPage();
  await recordingPage.routeFromHAR('lab.har', { url: '**/api/lab/net/**', update: true, updateContent: 'embed' });
  await recordingPage.goto('/net-har.html');
  await expect(recordingPage.getByTestId('har-status')).toHaveText('All 3 calls finished');
  await recording.close();

  const before = await (await request.get('/api/lab/net/hits')).json();

  const replay = await browser.newContext({ baseURL });
  const replayPage = await replay.newPage();
  // 👉 YOUR TURN: the replay fails at goto. Find out why and fix this line.
  await replayPage.routeFromHAR('lab.har', { url: '**/api/lab/net/**', notFound: 'abort' });
  await replayPage.goto('/net-har.html');
  await expect(replayPage.getByTestId('har-status')).toHaveText('All 3 calls finished');
  await replay.close();

  const after = await (await request.get('/api/lab/net/hits')).json();
  expect(after, 'The replay should not reach the server.').toEqual(before);
});
