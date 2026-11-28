// Failure scenario: a CI workflow for the framework. It is a GitHub Actions file inside a text.
// In this file a secret reference is written with a backslash first: \${{ ... }}. The backslash is not part of the YAML.
// The pipeline has five problems. A teammate reports: "CI is slow to fail, hides its report, and prints a password."
export const workflow = `\
name: Framework tests
on:
  push:
    branches: [main]
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    env:
      BASE_URL: https://staging.shop.example.test
      TEST_PASSWORD: \${{ secrets.TEST_PASSWORD }}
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
