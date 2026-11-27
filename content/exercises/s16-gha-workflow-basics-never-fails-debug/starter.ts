// A GitHub Actions workflow inside a text. Line 1 of the YAML is the first line after the backtick.
// In this file, a secret or expression is written with a backslash first: \${{ ... }}. The starter already does this.
export const workflow: string = `\
name: Playwright tests
on:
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
      # 👉 YOUR TURN (1): this step can never fail the pipeline. Fix it.
      - run: npx playwright test || true
      # 👉 YOUR TURN (2): this upload is skipped when tests fail. Fix the if line.
      - uses: actions/upload-artifact@v4
        if: \${{ success() }}
        with:
          name: playwright-report
          path: playwright-report/
`;
