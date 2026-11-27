// A GitHub Actions workflow inside a text. Line 1 of the YAML is the first line after the backtick.
// In this file, a secret or expression is written with a backslash first: \${{ ... }}. The starter already does this.
export const workflow: string = `\
name: Playwright tests
on:
  push:
    branches: [main]
  pull_request:
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: \${{ !cancelled() }}
        with:
          name: playwright-report
          path: playwright-report/
`;
