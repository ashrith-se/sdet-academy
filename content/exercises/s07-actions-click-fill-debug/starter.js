// Types a message into the Actions lab and sends it with Enter.
export async function sendMessage(page, text) {
  await page.goto('/actions.html');
  const box = page.getByLabel('Type here');
  // 👉 YOUR TURN: the message arrives empty. Find the line that is in the wrong place.
  await box.press('Enter');
  await box.fill(text);
}
