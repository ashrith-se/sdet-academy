// sturdy.ts
// For each element, choose the locator that will break the LEAST when the page layout changes.
//
// 1. The Login button
//   A: page.locator('div.form > div:nth-child(3) > button')
//   B: page.getByRole('button', { name: 'Login' })
//   C: page.locator('.btn-primary')
// 2. The Email field
//   A: page.locator('form > div > div > input')
//   B: page.locator('input').first()
//   C: page.getByLabel('Email')
// 3. The row for the product Mock Server Kit
//   A: page.locator('tr').nth(5)
//   B: page.getByRole('row', { name: 'Mock Server Kit' })
//   C: page.locator('#rows tr:nth-child(6)')
// 4. A chart that has no text, no label and no role (the developers added data-testid="sales-chart")
//   A: page.locator('div:nth-child(7) > div')
//   B: page.getByTestId('sales-chart')
//   C: page.locator('xpath=/html/body/div[2]/div[7]')

export const best = {
  loginButton: 'TODO', // 👉 YOUR TURN: 'A', 'B' or 'C'
  emailField: 'TODO',
  mockServerKitRow: 'TODO',
  salesChart: 'TODO',
};
