// A GitHub Actions workflow inside a text. Line 1 of the YAML is the first line after the backtick.
// In this file, a secret or expression is written with a backslash first: \${{ ... }}. The starter already does this.
export const workflow: string = `\
name: Playwright tests
on:
  push:
    branches: [main]
  # 👉 YOUR TURN (1): also run on pull requests. Add a pull_request key here.
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
      # 👉 YOUR TURN (2): install exactly what the lockfile says.
      - run: npm install
      # 👉 YOUR TURN (3): add the step that installs chromium with its system packages.
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: \${{ !cancelled() }}
        with:
          name: playwright-report
          path: playwright-report/
`;
