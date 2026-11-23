export async function readName(page, name) {
  await page.goto('/signup.html');
  await page.getByLabel('Full name').fill(name);
  return await page.getByLabel('Full name').inputValue();
}
