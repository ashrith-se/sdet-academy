export async function sendMessage(page, text) {
  await page.goto('/actions.html');
  const box = page.getByLabel('Type here');
  await box.fill(text);
  await box.press('Enter');
}
