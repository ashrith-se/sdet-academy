// Quick win: name the layer of each piece of code.
export const pieces = [
  { id: 'c1', code: 'expect(totalText).toBe("$12.50")' },
  { id: 'c2', code: 'page.getByRole("button", { name: "Pay" })' },
  { id: 'c3', code: 'class NavBar: opens the menu on every page' },
  { id: 'c4', code: 'baseURL: "http://127.0.0.1:4320"' },
  { id: 'c5', code: 'request.post("/api/orders", { data: order })' },
  { id: 'c6', code: 'a logged-in page that every test receives' },
];

export const placement: Record<string, string> = {
  c1: 'tests',
  c2: 'pages',
  c3: 'components',
  c4: 'config',
  c5: 'api',
  c6: 'fixtures',
};
