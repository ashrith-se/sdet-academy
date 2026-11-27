import { test, expect } from '@playwright/test';

test('the page shows messages from a mocked WebSocket server', async ({ page }) => {
  // This test plays the server. The real server is never used.
  await page.routeWebSocket(/\/api\/lab\/net\/ws$/, (ws) => {
    ws.send('Mock hello');
    // 👉 YOUR TURN: send 'mock echo: ' followed by the message.
    ws.onMessage((message) => ws.send(`mock echo: ${message}`));
  });

  await page.goto('/net-realtime.html');
  await expect(page.getByTestId('ws-status')).toHaveText('Connected');
  await expect(page.getByTestId('ws-message').first()).toHaveText('Mock hello');

  await page.getByTestId('ws-input').fill('ping');
  await page.getByTestId('ws-send').click();
  await expect(page.getByTestId('ws-message').last()).toHaveText('mock echo: ping');
});
