// Boss challenge solution: a safe nightly workflow.
// In a template string, write \${{ ... }} with a backslash before the dollar sign.
export const workflow: string = `
name: Nightly Playwright run
on:
  schedule:
    - cron: '15 1 * * *'
  workflow_dispatch:
permissions:
  contents: read
jobs:
  nightly:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    environment: staging
    env:
      BASE_URL: http://127.0.0.1:4320
      PRACTICE_PASSWORD: \${{ secrets.PRACTICE_PASSWORD }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: \${{ !cancelled() }}
        with:
          name: playwright-report
          path: playwright-report
          retention-days: 14
`;
