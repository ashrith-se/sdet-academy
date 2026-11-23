export async function chooseCountry(page) {
  await page.goto('/signup.html');
  const country = page.getByLabel('Country');
  await country.selectOption('Canada');
}
