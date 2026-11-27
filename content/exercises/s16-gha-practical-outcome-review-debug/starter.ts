// A GitHub Actions workflow inside a text. Line 1 of the YAML is the first line after the backtick.
// In this file, a secret or expression is written with a backslash first: \${{ ... }}. The starter already does this.
export const workflow: string = `\
name: Practice app tests
on:
  pull_request:
jobs:
  e2e:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4
        with:
          # 👉 YOUR TURN (1): this line is on the wrong step. Move it to setup-node.
          cache: npm
      - uses: actions/setup-node@v4
        with:
          node-version: 24
      # 👉 YOUR TURN (2): this step ignores the lockfile. Change the command.
      - run: npm install
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: \${{ !cancelled() }}
        with:
          name: playwright-report
          path: playwright-report/
`;
