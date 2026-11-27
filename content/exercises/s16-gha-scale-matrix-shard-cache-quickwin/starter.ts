// A GitHub Actions workflow, kept as text in a template string.
// The academy never runs it. A test reads the text as YAML and checks its shape.
export const workflow: string = `
name: Tests
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          # 👉 YOUR TURN: add the line   cache: npm   here (same spaces as node-version)
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
`;
